import React from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Ticket,
  XCircle,
} from 'lucide-react';
import { KUIS_RAMADAN_LIST } from '../data/kuisRamadan';
import { SponsorLogosBar } from './SponsorLogosBar';

interface KuisHarianCardProps {
  selectedDay: number;
  quizAnswers: Record<number, number>;
  onSelectDay: (day: number) => void;
  onSubmitAnswer: (day: number, optionIndex: number) => void;
  onOpenEvent: () => void;
}

export const KuisHarianCard: React.FC<KuisHarianCardProps> = ({
  selectedDay,
  quizAnswers,
  onSelectDay,
  onSubmitAnswer,
  onOpenEvent,
}) => {
  const clampedDay = Math.min(30, Math.max(1, selectedDay));
  const quiz = KUIS_RAMADAN_LIST[clampedDay - 1] ?? KUIS_RAMADAN_LIST[0];
  const chosenIndex = quizAnswers[quiz.day];
  const hasAnswered = typeof chosenIndex === 'number';
  const isCorrect = hasAnswered && chosenIndex === quiz.correctIndex;

  const totalAnswered = Object.keys(quizAnswers).length;
  const totalScore = KUIS_RAMADAN_LIST.reduce((acc, item) => {
    return quizAnswers[item.day] === item.correctIndex ? acc + 1 : acc;
  }, 0);

  return (
    <section className="rounded-2xl bg-white border border-slate-200 p-6 space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <HelpCircle className="w-5 h-5 text-emerald-800 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-slate-950">
              Kuis Harian · Hari ke-{quiz.day}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Skor benar: <span className="font-mono-num font-bold text-emerald-800">{totalScore}</span> / {totalAnswered || 0} terjawab (30 hari)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onSelectDay(clampedDay <= 1 ? 30 : clampedDay - 1)}
            aria-label="Kuis hari sebelumnya"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onSelectDay(clampedDay >= 30 ? 1 : clampedDay + 1)}
            aria-label="Kuis hari berikutnya"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Sponsor Presenter Strip */}
      <SponsorLogosBar label="Dipersembahkan oleh" variant="light" compact />

      {/* Question */}
      <div className="space-y-3">
        <p className="text-base font-bold text-slate-950 leading-snug">{quiz.question}</p>

        <div className="space-y-2.5">
          {quiz.options.map((opt, idx) => {
            const letter = ['A', 'B', 'C', 'D'][idx];
            const isSelected = chosenIndex === idx;
            const isAnswer = idx === quiz.correctIndex;

            let btnStyle =
              'border-slate-200 bg-white text-slate-800 hover:bg-slate-50 hover:border-slate-300';
            if (hasAnswered) {
              if (isAnswer) {
                btnStyle = 'border-emerald-700 bg-emerald-50 text-emerald-950 font-semibold';
              } else if (isSelected) {
                btnStyle = 'border-rose-500 bg-rose-50 text-rose-950';
              } else {
                btnStyle = 'border-slate-200 bg-slate-50/70 text-slate-500';
              }
            }

            return (
              <button
                key={opt}
                type="button"
                disabled={hasAnswered}
                onClick={() => onSubmitAnswer(quiz.day, idx)}
                className={`w-full min-h-[48px] px-4 py-2.5 rounded-xl border text-left text-sm flex items-center justify-between gap-3 transition-colors ${
                  hasAnswered ? 'cursor-default' : 'cursor-pointer'
                } ${btnStyle}`}
              >
                <span className="flex items-start gap-2.5 min-w-0">
                  <span className="font-mono-num font-bold shrink-0">{letter}.</span>
                  <span>{opt}</span>
                </span>
                {hasAnswered && isAnswer && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                )}
                {hasAnswered && isSelected && !isAnswer && (
                  <XCircle className="w-4 h-4 text-rose-600 shrink-0" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Feedback & Sponsor CTA */}
      {hasAnswered && (
        <div
          className={`rounded-xl border p-4 space-y-2.5 ${
            isCorrect
              ? 'bg-emerald-50/80 border-emerald-200 text-emerald-950'
              : 'bg-amber-50/80 border-amber-200 text-amber-950'
          }`}
        >
          <p className="text-xs font-bold">
            {isCorrect
              ? 'Jawaban Benar! MasyaAllah, wawasan Ramadan bertambah.'
              : 'Belum tepat — simak penjelasannya:'}
          </p>
          <p className="text-xs leading-relaxed text-slate-800">{quiz.explanation}</p>
          <div className="pt-1">
            <button
              type="button"
              onClick={onOpenEvent}
              className="min-h-[40px] px-3 inline-flex items-center gap-1.5 rounded-lg bg-[#065F46] text-white text-xs font-semibold hover:bg-emerald-900 cursor-pointer"
            >
              <Ticket className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Cek Kupon & Hadiah Sponsor di Event</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
