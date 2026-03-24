'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import QuizSetupForm from '@/components/QuizSetupForm';
import QuizLoadingOverlay from '@/components/QuizLoadingOverlay';
import { AIModel, Difficulty, Quiz } from '@/types/quiz';

export default function QuizSetupPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [limitReached, setLimitReached] = useState(false);
  const [loadingSubject, setLoadingSubject] = useState('');

  const handleSubmit = async (subject: string, difficulty: Difficulty, questionCount: number, model: AIModel) => {
    setIsLoading(true);
    setError(null);
    setLimitReached(false);
    setLoadingSubject(subject);

    try {
      const response = await fetch('/api/quiz/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, difficulty, questionCount, model }),
      });

      if (!response.ok) {
        const data = await response.json();
        if (data.limitReached) {
          setLimitReached(true);
        }
        throw new Error(data.error || 'Failed to generate quiz');
      }

      const quiz: Quiz = await response.json();

      sessionStorage.setItem(`quiz-${quiz.id}`, JSON.stringify(quiz));

      // Save to quiz history in localStorage
      const history = JSON.parse(localStorage.getItem('quizHistory') || '[]');
      history.unshift({
        id: quiz.id,
        subject: quiz.subject,
        difficulty: quiz.difficulty,
        questionCount: quiz.questions.length,
        createdAt: quiz.createdAt,
      });
      localStorage.setItem('quizHistory', JSON.stringify(history.slice(0, 50)));

      router.push(`/quiz/${quiz.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <QuizLoadingOverlay subject={loadingSubject} />;
  }

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-gray-50 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md animate-fade-in">
        <h1 className="text-3xl font-bold text-gray-900 text-center mb-2">Create a Quiz</h1>
        <p className="text-gray-500 text-center mb-8">
          Enter a subject and we&apos;ll generate a quiz for you using AI
        </p>

        {error && (
          <div className={`mb-6 p-4 border rounded-lg text-sm flex items-start gap-3 ${
            limitReached ? 'bg-amber-50 border-amber-200 text-amber-800' : 'bg-red-50 border-red-200 text-red-700'
          }`}>
            <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <p className="font-medium">{limitReached ? 'Daily limit reached' : 'Failed to generate quiz'}</p>
              <p className="mt-1">{error}</p>
              {limitReached && (
                <Link
                  href="/pricing"
                  className="inline-flex items-center gap-1 mt-2 text-sm font-medium text-blue-600 hover:text-blue-800"
                >
                  View Pro plan
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>
              )}
            </div>
          </div>
        )}

        <QuizSetupForm onSubmit={handleSubmit} isLoading={isLoading} />
      </div>
    </div>
  );
}
