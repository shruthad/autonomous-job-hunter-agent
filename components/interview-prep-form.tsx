"use client";

import { useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, MessagesSquare, Play, Sparkles } from "lucide-react";

type JobOption = {
  id: string;
  title: string;
  company: string;
  fitScore: number | null;
  skills: string;
  interviewQuestions: {
    id: string;
    category: string;
    question: string;
    sampleAnswer: string | null;
  }[];
};

type Question = {
  id: string;
  category: string;
  question: string;
  sampleAnswer: string | null;
};

const categories = ["TECHNICAL", "BEHAVIORAL", "ML", "NLP", "LLM", "SQL"];

export function InterviewPrepForm({ jobs }: { jobs: JobOption[] }) {
  const [selectedJobId, setSelectedJobId] = useState(jobs[0]?.id ?? "");
  const [selectedCategories, setSelectedCategories] = useState<string[]>(["TECHNICAL", "BEHAVIORAL", "LLM", "SQL"]);
  const [countPerCategory, setCountPerCategory] = useState(1);
  const [questions, setQuestions] = useState<Question[]>(jobs[0]?.interviewQuestions ?? []);
  const [mockIndex, setMockIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedJob = useMemo(() => jobs.find((job) => job.id === selectedJobId) ?? jobs[0], [jobs, selectedJobId]);
  const mockQuestion = questions[mockIndex];

  function toggleCategory(category: string) {
    setSelectedCategories((current) =>
      current.includes(category) ? current.filter((item) => item !== category) : [...current, category]
    );
  }

  async function generateQuestions() {
    setIsLoading(true);
    setError(null);
    setShowAnswer(false);
    setMockIndex(0);

    const response = await fetch("/api/interview/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        jobId: selectedJobId,
        categories: selectedCategories,
        countPerCategory
      })
    });
    const body = await response.json();
    setIsLoading(false);

    if (!response.ok) {
      setError(body.error ?? "Could not generate interview questions.");
      return;
    }

    setQuestions(body.questions);
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[0.85fr_1.15fr]">
      <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-moss">Question generator</p>
            <h2 className="mt-1 text-lg font-semibold text-ink">Build a prep set</h2>
            <p className="mt-1 text-sm leading-6 text-ink/60">
              Generate role-aware technical, behavioral, ML, NLP, LLM, and SQL questions with sample answers.
            </p>
          </div>
          <MessagesSquare className="h-5 w-5 shrink-0 text-coral" aria-hidden="true" />
        </div>

        <div className="mt-5 grid gap-4">
          <label className="block">
            <span className="text-sm font-semibold text-ink">Saved job</span>
            <select
              value={selectedJobId}
              onChange={(event) => {
                const nextId = event.target.value;
                const nextJob = jobs.find((job) => job.id === nextId);
                setSelectedJobId(nextId);
                setQuestions(nextJob?.interviewQuestions ?? []);
                setMockIndex(0);
                setShowAnswer(false);
              }}
              className="mt-2 w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-sm outline-none focus:border-moss"
            >
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>
                  {job.title} at {job.company} {job.fitScore ? `(${job.fitScore}%)` : ""}
                </option>
              ))}
            </select>
          </label>

          <div>
            <p className="text-sm font-semibold text-ink">Categories</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {categories.map((category) => (
                <label key={category} className="flex items-center gap-2 rounded-md border border-ink/10 px-3 py-2 text-sm">
                  <input
                    type="checkbox"
                    checked={selectedCategories.includes(category)}
                    onChange={() => toggleCategory(category)}
                    className="h-4 w-4 accent-coral"
                  />
                  {category}
                </label>
              ))}
            </div>
          </div>

          <label className="block">
            <span className="text-sm font-semibold text-ink">Questions per category</span>
            <select
              value={countPerCategory}
              onChange={(event) => setCountPerCategory(Number(event.target.value))}
              className="mt-2 w-full rounded-md border border-ink/15 bg-white px-3 py-2 text-sm outline-none focus:border-moss"
            >
              <option value={1}>1</option>
              <option value={2}>2</option>
            </select>
          </label>
        </div>

        {selectedJob ? (
          <div className="mt-5 rounded-md border border-ink/10 bg-mist p-4">
            <p className="text-sm font-semibold text-ink">{selectedJob.company}</p>
            <p className="mt-1 text-sm text-ink/65">{selectedJob.title}</p>
            <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-ink/45">
              {questions.length} saved prep questions
            </p>
          </div>
        ) : null}

        {error ? (
          <div className="mt-4 flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {error}
          </div>
        ) : null}

        <button
          type="button"
          onClick={generateQuestions}
          disabled={isLoading || selectedCategories.length === 0}
          className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white hover:bg-coral disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Sparkles className="h-4 w-4" aria-hidden="true" />}
          Generate questions
        </button>
      </section>

      <section className="rounded-lg border border-ink/10 bg-white p-5 shadow-soft">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-moss">Mock mode</p>
            <h2 className="mt-1 text-lg font-semibold text-ink">Practice queue</h2>
          </div>
          <Play className="h-5 w-5 text-coral" aria-hidden="true" />
        </div>

        {isLoading ? (
          <div className="mt-6 space-y-3">
            {Array.from({ length: 5 }).map((_, index) => (
              <div key={index} className="h-16 animate-pulse rounded-md bg-mist" />
            ))}
          </div>
        ) : mockQuestion ? (
          <div className="mt-5 space-y-5">
            <div className="rounded-md border border-ink/10 p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-md bg-mist px-2 py-1 text-xs font-semibold text-ink/70">
                  {mockQuestion.category}
                </span>
                <span className="text-xs font-semibold text-ink/45">
                  {mockIndex + 1} / {questions.length}
                </span>
              </div>
              <p className="mt-4 text-lg font-semibold leading-7 text-ink">{mockQuestion.question}</p>
              {showAnswer ? (
                <p className="mt-4 rounded-md bg-moss/10 p-4 text-sm leading-6 text-ink/70">
                  {mockQuestion.sampleAnswer ?? "Use a structured answer with context, tradeoffs, action, and result."}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => setShowAnswer((value) => !value)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-md border border-ink/15 px-4 py-2 text-sm font-semibold text-ink hover:border-coral hover:text-coral"
              >
                {showAnswer ? "Hide answer" : "Show answer"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setMockIndex((index) => (index + 1) % questions.length);
                  setShowAnswer(false);
                }}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-moss px-4 py-2 text-sm font-semibold text-white hover:bg-coral"
              >
                Next question
              </button>
            </div>

            <div className="space-y-2">
              {questions.map((question, index) => (
                <button
                  key={question.id}
                  type="button"
                  onClick={() => {
                    setMockIndex(index);
                    setShowAnswer(false);
                  }}
                  className="block w-full rounded-md border border-ink/10 p-3 text-left text-sm text-ink/70 hover:border-coral"
                >
                  <span className="font-semibold text-ink">{question.category}: </span>
                  {question.question}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 rounded-md bg-moss/10 p-3 text-sm font-semibold text-moss">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Questions are saved to the selected job
            </div>
          </div>
        ) : (
          <div className="mt-6 rounded-md border border-dashed border-ink/20 p-6 text-center">
            <MessagesSquare className="mx-auto h-7 w-7 text-gold" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold text-ink">No prep questions yet</p>
            <p className="mt-1 text-sm leading-6 text-ink/60">
              Generate a set to start mock interview practice.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
