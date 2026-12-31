"use client";

import { useState } from "react";

type Question = {
  question: string;
  options: string[];
  answer: number;
  explanation: string;
};

const QUESTIONS: Question[] = [
  {
    question: "What does the term “artificial intelligence” mean?",
    options: [
      "Software that can perform tasks that normally require human intelligence",
      "Any program that runs on a computer",
      "A robot that looks like a human",
      "A database of facts",
    ],
    answer: 0,
    explanation:
      "AI is a broad field: any system designed to perform tasks — recognizing speech, making predictions, playing games — that would otherwise require human intelligence.",
  },
  {
    question: "Which statement best describes machine learning?",
    options: [
      "Programming a computer with step-by-step rules for every situation",
      "Training a model on data so it learns patterns and improves with experience",
      "Storing information in larger hard drives",
      "Connecting computers over the internet",
    ],
    answer: 1,
    explanation:
      "Instead of hand-writing rules, machine learning feeds examples (training data) to an algorithm that learns the underlying patterns and gets better as it sees more data.",
  },
  {
    question: "Artificial neural networks are inspired by:",
    options: [
      "The structure of the human brain",
      "The layout of electrical power grids",
      "The design of modern factories",
      "The rules of chess",
    ],
    answer: 0,
    explanation:
      "Neural networks are loosely inspired by biological neurons: layers of simple connected units pass signals to each other and adjust their connection strengths while learning.",
  },
  {
    question: "In machine learning, what is “training data”?",
    options: [
      "The manual that ships with an AI product",
      "Data used to test how fast a computer runs",
      "The collection of examples a model learns patterns from",
      "Encrypted backups of a database",
    ],
    answer: 2,
    explanation:
      "Training data is the set of labeled or unlabeled examples the model studies during training — the quality and variety of this data largely determine how well the model performs.",
  },
  {
    question: "Which of these is an example of narrow (weak) AI?",
    options: [
      "A machine with human-level reasoning across all domains",
      "A voice assistant that recognizes speech and sets reminders",
      "A conscious robot with its own goals",
      "A program that can invent new laws of physics",
    ],
    answer: 1,
    explanation:
      "Narrow AI does one task well — like speech recognition or spam filtering. We have no general AI that matches humans across all domains yet; everything in use today is narrow AI.",
  },
];

function scoreTier(score: number): string {
  if (score >= 4) return "Excellent — you have a solid grasp of AI fundamentals.";
  if (score >= 3) return "Good — a few gaps, but the core ideas are landing.";
  return "Keep learning — review the explanations below and try again.";
}

export default function AiQuiz() {
  const [current, setCurrent] = useState<number>(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [finished, setFinished] = useState<boolean>(false);

  const total = QUESTIONS.length;
  const q = QUESTIONS[current] as Question;
  const locked = picked !== null;
  const score = answers.filter(Boolean).length;

  const handlePick = (idx: number) => {
    if (locked) return;
    setPicked(idx);
    setAnswers((prev) => [...prev, idx === q.answer]);
  };

  const handleNext = () => {
    if (current + 1 >= total) {
      setFinished(true);
    } else {
      setCurrent((c) => c + 1);
      setPicked(null);
    }
  };

  const handleRestart = () => {
    setCurrent(0);
    setPicked(null);
    setAnswers([]);
    setFinished(false);
  };

  const optionStyle = (idx: number): string => {
    const base = "w-full rounded-xl border px-4 py-3 text-left text-sm transition ";
    if (!locked) {
      return base + "border-slate-800 bg-ink text-slate-300 hover:border-accent/60 hover:text-white";
    }
    if (idx === q.answer) {
      return base + "border-emerald-400/60 bg-emerald-400/10 text-emerald-300";
    }
    if (idx === picked) {
      return base + "border-rose-400/60 bg-rose-400/10 text-rose-300";
    }
    return base + "border-slate-800 bg-ink text-slate-500";
  };

  return (
    <>
      {!finished ? (
        <div>
          <div className="flex items-center justify-between text-sm text-slate-400">
            <span>
              Question {current + 1} of {total}
            </span>
            <span>
              Score: <span className="font-semibold text-accent">{score}</span>
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-accent to-viol transition-all duration-300"
              style={{ width: `${((current + 1) / total) * 100}%` }}
            />
          </div>

          <h2 className="mt-6 text-xl font-semibold text-white">{q.question}</h2>

          <div className="mt-4 space-y-3">
            {q.options.map((opt, idx) => (
              <button key={idx} onClick={() => handlePick(idx)} disabled={locked} className={optionStyle(idx)}>
                <span className="mr-3 inline-flex h-6 w-6 items-center justify-center rounded-full border border-slate-700 text-xs text-slate-400">
                  {String.fromCharCode(65 + idx)}
                </span>
                {opt}
              </button>
            ))}
          </div>

          {locked && (
            <div className="mt-5 rounded-2xl border border-slate-800 bg-ink p-5">
              <p className={`text-sm font-semibold ${picked === q.answer ? "text-emerald-400" : "text-rose-400"}`}>
                {picked === q.answer ? "Correct" : "Not quite — the correct answer is highlighted."}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{q.explanation}</p>
              <button
                onClick={handleNext}
                className="mt-4 rounded-xl border border-accent bg-accent/15 px-6 py-2 text-sm font-semibold text-accent transition hover:bg-accent/25"
              >
                {current + 1 >= total ? "See results" : "Next question"}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div>
          <div className="rounded-2xl border border-slate-800 bg-ink p-8 text-center">
            <p className="text-sm uppercase tracking-widest text-slate-400">Your score</p>
            <p className="mt-2 text-6xl font-bold text-white">
              {score}
              <span className="text-2xl text-slate-500">/{total}</span>
            </p>
            <p className="mt-3 text-lg text-accent">{scoreTier(score)}</p>
            <button
              onClick={handleRestart}
              className="mt-6 rounded-xl bg-gradient-to-r from-accent to-viol px-6 py-2.5 text-sm font-bold text-ink transition hover:opacity-90"
            >
              Restart quiz
            </button>
          </div>

          <h3 className="mt-8 text-sm font-semibold uppercase tracking-wider text-slate-400">Review</h3>
          <div className="mt-3 space-y-3">
            {QUESTIONS.map((item, i) => (
              <div key={i} className="rounded-2xl border border-slate-800 bg-ink p-5">
                <p className="text-sm font-semibold text-white">
                  <span className={`mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full text-xs ${answers[i] ? "bg-emerald-400/15 text-emerald-300" : "bg-rose-400/15 text-rose-300"}`}>
                    {answers[i] ? "✓" : "✗"}
                  </span>
                  {item.question}
                </p>
                <p className="mt-2 pl-8 text-sm text-slate-400">
                  Correct answer: <span className="text-emerald-300">{item.options[item.answer]}</span>
                </p>
                <p className="mt-1 pl-8 text-sm text-slate-500">{item.explanation}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
