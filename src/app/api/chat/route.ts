import { createGroq } from '@ai-sdk/groq';
import { convertToModelMessages, streamText, tool, type UIMessage } from 'ai';

import { findRelevantContent } from '@/lib/db';
import { generateQuizSchema } from '@/lib/tools';

const groq = createGroq({
	apiKey: process.env.GROQ_API_KEY,
});

type MessageLike = {
	role?: string;
	content?: unknown;
	parts?: unknown;
};

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === 'object' && value !== null;
}

function extractSegments(message: MessageLike | undefined): unknown[] {
	if (!message) {
		return [];
	}

	if (Array.isArray(message.parts)) {
		return message.parts;
	}

	if (Array.isArray(message.content)) {
		return message.content;
	}

	return [];
}

function hasImagePart(segments: unknown[]): boolean {
	return segments.some(segment => isRecord(segment) && (segment.type === 'image' || segment.type === 'image_url'));
}

function extractTextFromSegments(segments: unknown[]): string {
	return segments
		.map(segment => {
			if (typeof segment === 'string') {
				return segment;
			}

			if (isRecord(segment)) {
				if (typeof segment.text === 'string') {
					return segment.text;
				}

				if (segment.type === 'text' && typeof segment.content === 'string') {
					return segment.content;
				}
			}

			return '';
		})
		.filter(Boolean)
		.join(' ')
		.trim();
}

function extractMessages(body: unknown): MessageLike[] {
	if (!isRecord(body) || !Array.isArray(body.messages)) {
		return [];
	}

	return body.messages.filter(isRecord) as MessageLike[];
}

export async function POST(request: Request): Promise<Response> {
	try {
		const body = (await request.json()) as unknown;
		const messages = extractMessages(body);
		const lastMessage = messages[messages.length - 1];
		const lastMessageSegments = extractSegments(lastMessage);
		const imageDetected = hasImagePart(lastMessageSegments);

		const modelMessages = await convertToModelMessages(
			messages.map(message => {
				const { ...rest } = message as MessageLike & { id?: string };

				return rest as Omit<UIMessage, 'id'>;
			}),
			{
				ignoreIncompleteToolCalls: true,
			},
		);

		if (imageDetected) {
			const result = streamText({
				model: groq('llama-3.2-11b-vision-preview'),
				system:
					'You are an educational visual analysis assistant. Read diagrams, screenshots, and chart-like images carefully, explain the key concepts, and answer directly from what is visible in the image.',
				messages: modelMessages,
			});

			return result.toUIMessageStreamResponse();
		}

		const userQueryText = extractTextFromSegments(lastMessageSegments);
		const relevantChunks = await findRelevantContent(userQueryText);
		const retrievedContext = relevantChunks.map(chunk => chunk.content).join('\n\n');

		const systemPrompt = retrievedContext
			? `You are a precise educational assistant. Treat the following retrieved textbook context as the authoritative ground truth:\n\n${retrievedContext}`
			: 'You are a precise educational assistant. Answer clearly and accurately using your general knowledge when no retrieved context is available.';

		const result = streamText({
			model: groq('llama-3.3-70b-versatile'),
			system: systemPrompt,
			messages: modelMessages,
			tools: {
				createInteractiveQuiz: tool({
					inputSchema: generateQuizSchema,
					execute: async input => input,
				}),
			},
		});

		return result.toUIMessageStreamResponse();
	} catch (error) {
		console.error('chat route failed', error);

		return new Response('Unable to process request.', {
			status: 500,
		});
	}
}
