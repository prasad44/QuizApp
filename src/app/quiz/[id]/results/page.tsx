'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Quiz } from '@/types/quiz';
import QuizResults from '@/components/QuizResults';
import Link from 'next/link';

export default function ResultsPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [timeTaken, setTimeTaken] = useState<number | null>(null);
  const [saved, setSaved] = useState(false);
  const savedRef = useRef(false);

  useEffect(() => {
    const storedQuiz = sessionStorage.getItem(`quiz-${params.id}`);
    const storedAnswers = sessionStorage.getItem(`quiz-answers-${params.id}`);
    const storedTime = sessionStorage.getItem(`quiz-time-${params.id}`);

    if (storedQuiz && storedAnswers) {
      setQuiz(JSON.parse(storedQuiz));
      setAnswers(JSON.parse(storedAnswers));
      if (storedTime) setTimeTaken(parseInt(storedTime));
    } else {
      router.push('/quiz');
    }
  }, [params.id, router]);

  // Save to MongoDB when user is signed in
  useEffect(() => {
    if (!quiz || !session?.user?.id || savedRef.current) return;
    savedRef.current = true;

    const score = quiz.questions.reduce((acc, q, i) => acc + (answers[i] === q.correctAnswer ? 1 : 0), 0);

    fetch('/api/quiz/save', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        subject: quiz.subject,
        difficulty: quiz.difficulty,
        questions: quiz.questions,
        answers,
        score,
        totalQuestions: quiz.questions.length,
        timeTaken,
      }),
    })
      .then((res) => {
        if (res.ok) setSaved(true);
      })
      .catch(() => {});
  }, [quiz, session, answers, timeTaken]);

  if (!quiz) {
    return (
      <div className="min-h-[calc(100vh-8rem)] bg-gray-50 flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-gray-50 flex flex-col items-center p-4 sm:p-6">
      <div className="w-full max-w-2xl animate-slide-up">
        <h1 className="text-3xl font-bold text-gray-900 text-center mb-2">Quiz Results</h1>
        <div className="flex items-center justify-center gap-4 text-sm text-gray-500 mb-8">
          <span>{quiz.subject}</span>
          <span className="w-1 h-1 rounded-full bg-gray-300" />
          <span className="capitalize">{quiz.difficulty}</span>
          {timeTaken !== null && (
            <>
              <span className="w-1 h-1 rounded-full bg-gray-300" />
              <span>{formatTime(timeTaken)}</span>
            </>
          )}
        </div>

        {saved && (
          <div className="mb-6 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm text-center flex items-center justify-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Results saved to your account
          </div>
        )}

        {!session && (
          <div className="mb-6 p-3 bg-blue-50 border border-blue-200 rounded-lg text-blue-700 text-sm text-center">
            <Link href="/auth/signin" className="font-medium underline hover:text-blue-800">Sign in</Link> to save your quiz results and track progress
          </div>
        )}

        <QuizResults quiz={quiz} answers={answers} />

        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8 pb-8">
          <button
            onClick={() => {
              sessionStorage.removeItem(`quiz-answers-${quiz.id}`);
              sessionStorage.removeItem(`quiz-time-${quiz.id}`);
              router.push(`/quiz/${quiz.id}`);
            }}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 border border-blue-600 text-blue-600 font-medium rounded-lg hover:bg-blue-50 transition"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Try Again
          </button>
          <Link
            href="/quiz"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition"
          >
            New Quiz
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </Link>
        </div>
      </div>
    </div>
  );
}
