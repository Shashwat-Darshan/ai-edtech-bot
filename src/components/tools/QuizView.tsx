'use client';

import React, { useState } from 'react';

import type { QuizData } from '@/lib/tools';

type QuizViewProps = {
	data: QuizData;
};

export function QuizView({ data }: QuizViewProps) {
	const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
	const [submitted, setSubmitted] = useState(false);

	const canSubmit = data.questions.length > 0 && data.questions.every(question => selectedAnswers[question.id] !== undefined);

	const submittedCount = data.questions.reduce((count, question) => {
		const selectedIndex = selectedAnswers[question.id];

		return submitted && selectedIndex === question.correctAnswerIndex ? count + 1 : count;
	}, 0);

	return (
		<section className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-2xl shadow-slate-950/40">
			<div className="mb-4 flex items-start justify-between gap-4">
				<div>
					<p className="text-xs uppercase tracking-[0.3em] text-slate-400">Interactive Quiz</p>
					<h2 className="mt-2 text-xl font-semibold text-slate-50">{data.topic}</h2>
				</div>
				<div className="rounded-full border border-slate-700 bg-slate-950 px-3 py-1 text-xs text-slate-300">
					{submitted ? `${submittedCount}/${data.questions.length} correct` : `${Object.keys(selectedAnswers).length}/${data.questions.length} answered`}
				</div>
			</div>

			<div className="space-y-4">
				{data.questions.map(question => {
					const selectedIndex = selectedAnswers[question.id];

					return (
						<div key={question.id} className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
							<p className="text-sm font-medium text-slate-100">{question.questionText}</p>
							<div className="mt-3 space-y-2">
								{question.options.map((option, optionIndex) => {
									const isSelected = selectedIndex === optionIndex;
									const isCorrect = optionIndex === question.correctAnswerIndex;
									const showCorrect = submitted && isCorrect;
									const showIncorrectSelection = submitted && isSelected && !isCorrect;

									const buttonClasses = [
										'w-full rounded-lg border px-3 py-2 text-left text-sm transition',
										submitted ? 'cursor-default' : 'cursor-pointer hover:border-sky-500 hover:bg-slate-900',
										!submitted && isSelected ? 'border-sky-500 bg-sky-500/10 text-slate-50' : 'border-slate-800 bg-slate-900/40 text-slate-200',
										showCorrect ? 'border-emerald-500 bg-emerald-500/10 text-emerald-100' : '',
										showIncorrectSelection ? 'border-rose-500 bg-rose-500/10 text-rose-100' : '',
									]
										.filter(Boolean)
										.join(' ');

									return (
										<button
											key={option}
											type="button"
											className={buttonClasses}
											disabled={submitted}
											onClick={() => {
												if (!submitted) {
													setSelectedAnswers(previous => ({
														...previous,
														[question.id]: optionIndex,
													}));
												}
											}}
										>
											{option}
										</button>
									);
								})}
							</div>
						</div>
					);
				})}
			</div>

			<div className="mt-5 flex items-center justify-end">
				<button
					type="button"
					className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-medium text-slate-950 transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
					disabled={!canSubmit || submitted}
					onClick={() => setSubmitted(true)}
				>
					Submit quiz
				</button>
			</div>
		</section>
	);
}
