import { z } from 'zod';

const quizQuestionSchema = z
	.object({
		id: z.number().int(),
		questionText: z.string().describe('The quiz question statement shown to the learner.'),
		options: z
			.array(z.string())
			.length(4)
			.describe('Must provide exactly four distinct answer options.'),
		correctAnswerIndex: z.number().int().min(0).max(3),
	})
	.describe('A single multiple-choice quiz question definition.');

export const generateQuizSchema = z
	.object({
		topic: z
			.string()
			.describe('The subject or learning objective that the quiz should assess.'),
		questions: z
			.array(quizQuestionSchema)
			.min(1)
			.max(5)
			.describe('A bounded set of multiple-choice questions for the quiz.'),
	})
	.superRefine((data, ctx) => {
		const seenIds = new Set<number>();

		data.questions.forEach((question, index) => {
			if (seenIds.has(question.id)) {
				ctx.addIssue({
					code: z.ZodIssueCode.custom,
					path: ['questions', index, 'id'],
					message: 'Each question id must be unique.',
				});
			}

			seenIds.add(question.id);
		});
	});

export type QuizData = z.infer<typeof generateQuizSchema>;
