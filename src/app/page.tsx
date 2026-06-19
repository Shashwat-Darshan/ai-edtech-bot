"use client";

import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { useState, type ChangeEvent, type FormEvent } from 'react';

import { QuizView } from '@/components/tools/QuizView';
import { generateQuizSchema, type QuizData } from '@/lib/tools';

type AssistantToolInvocation = {
  toolName?: string;
  state?: string;
  result?: unknown;
  output?: unknown;
};

type ChatMessage = {
  id: string;
  role: 'system' | 'user' | 'assistant';
  parts?: Array<{
    type?: string;
    text?: string;
    state?: string;
    output?: unknown;
    result?: unknown;
    toolName?: string;
  }>;
  toolInvocations?: AssistantToolInvocation[];
};

const chatTransport = new DefaultChatTransport({
  api: '/api/chat',
});

export default function Home() {
  const { messages, sendMessage } = useChat({
    transport: chatTransport,
  });
  const [input, setInput] = useState('');

  const handleInputChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setInput(event.target.value);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedInput = input.trim();

    if (!trimmedInput) {
      return;
    }

    await sendMessage({ text: trimmedInput });
    setInput('');
  };

  const renderQuiz = (payload: unknown, key: string) => {
    const parsed = generateQuizSchema.safeParse(payload);

    if (!parsed.success) {
      return null;
    }

    return <QuizView key={key} data={parsed.data} />;
  };

  const chatMessages = messages as ChatMessage[];

  return (
    <main className="flex h-screen flex-col bg-slate-950 text-slate-100">
      <header className="border-b border-slate-900 bg-slate-950/80 px-6 py-4 backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-slate-500">AI Ed-Tech Bot</p>
            <h1 className="mt-1 text-xl font-semibold text-slate-50">Learning workspace</h1>
          </div>
          <p className="text-sm text-slate-400">Context-aware chat with quiz generation</p>
        </div>
      </header>

      <section className="flex min-h-0 flex-1 flex-col">
        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
          <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
            {chatMessages.map(message => {
              const isAssistant = message.role === 'assistant';
              const textParts = message.parts?.filter(part => part.type === 'text' && typeof part.text === 'string') ?? [];
              const textContent = textParts.map(part => part.text).join(' ').trim();
              const legacyToolInvocations = message.toolInvocations ?? [];
              const quizFromParts = message.parts?.flatMap((part, index) => {
                if (part.type === 'tool-createInteractiveQuiz' && part.state === 'output-available') {
                  const payload = part.output ?? part.result;
                  const rendered = renderQuiz(payload, `${message.id}-tool-${index}`);

                  return rendered ? [rendered] : [];
                }

                return [];
              }) ?? [];

              const quizFromLegacyTools = legacyToolInvocations.flatMap((toolInvocation, index) => {
                if (toolInvocation.toolName === 'createInteractiveQuiz' && toolInvocation.state === 'result') {
                  const payload = toolInvocation.result ?? toolInvocation.output;
                  const rendered = renderQuiz(payload, `${message.id}-legacy-tool-${index}`);

                  return rendered ? [rendered] : [];
                }

                return [];
              });

              return (
                <div key={message.id} className={`flex ${isAssistant ? 'justify-start' : 'justify-end'}`}>
                  <div className={`flex max-w-3xl flex-col gap-3 ${isAssistant ? 'items-start' : 'items-end'}`}>
                    <div
                      className={`rounded-2xl border px-4 py-3 text-sm leading-6 shadow-lg ${
                        isAssistant
                          ? 'border-slate-800 bg-slate-900 text-slate-100'
                          : 'border-sky-900/60 bg-sky-500/10 text-sky-50'
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{textContent || (isAssistant ? 'Thinking…' : '')}</p>
                    </div>
                    <div className="w-full space-y-3">
                      {quizFromParts}
                      {quizFromLegacyTools}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <footer className="border-t border-slate-900 bg-slate-950/95 px-4 py-4 backdrop-blur">
          <form onSubmit={handleSubmit} className="mx-auto flex w-full max-w-5xl gap-3">
            <textarea
              className="min-h-14 flex-1 resize-none rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-sky-500"
              placeholder="Ask about the lesson, paste a screenshot, or request a quiz..."
              value={input}
              onChange={handleInputChange}
              rows={1}
            />
            <button
              type="submit"
              className="rounded-2xl bg-sky-500 px-5 py-3 text-sm font-medium text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
              disabled={!input.trim()}
            >
              Send
            </button>
          </form>
        </footer>
      </section>
    </main>
  );
}
