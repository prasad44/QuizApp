'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';

interface QuizHistoryItem {
  _id?: string;
  id?: string;
  subject: string;
  difficulty: string;
  questionCount?: number;
  totalQuestions?: number;
  score?: number;
  timeTaken?: number;
  createdAt: string;
  completedAt?: string;
}

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const [history, setHistory] = useState<QuizHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadHistory() {
      if (status === 'loading') return;

      if (session?.user?.id) {
        // Fetch from MongoDB
        try {
          const res = await fetch('/api/quiz/history');
          if (res.ok) {
            const data = await res.json();
            setHistory(data);
          }
        } catch {
          // Fallback to localStorage
          const stored = localStorage.getItem('quizHistory');
          if (stored) setHistory(JSON.parse(stored));
        }
      } else {
        // Not signed in — use localStorage
        const stored = localStorage.getItem('quizHistory');
        if (stored) setHistory(JSON.parse(stored));
      }
      setLoading(false);
    }

    loadHistory();
  }, [session, status]);

  const clearHistory = () => {
    localStorage.removeItem('quizHistory');
    setHistory([]);
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-8rem)] bg-gray-50 flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  const getQuestionCount = (item: QuizHistoryItem) => item.totalQuestions || item.questionCount || 0;
  const completedQuizzes = history.filter(q => q.score !== undefined);
  const totalScore = completedQuizzes.reduce((acc, q) => acc + (q.score || 0), 0);
  const totalQuestions = completedQuizzes.reduce((acc, q) => acc + getQuestionCount(q), 0);
  const avgPercentage = totalQuestions > 0 ? Math.round((totalScore / totalQuestions) * 100) : 0;

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-gray-50 p-4 sm:p-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-500 mt-1">
              {session ? 'Your quiz history and performance' : 'Track your quiz history and performance'}
            </p>
          </div>
          <Link
            href="/quiz"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition text-sm"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            New Quiz
          </Link>
        </div>

        {!session && (
          <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-xl text-blue-700 text-sm flex items-start gap-3">
            <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p>
              <Link href="/auth/signin" className="font-medium underline hover:text-blue-800">Sign in</Link> to save your quiz results permanently and access them from any device.
            </p>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl border p-6">
            <p className="text-sm text-gray-500 mb-1">Total Quizzes</p>
            <p className="text-3xl font-bold text-gray-900">{history.length}</p>
          </div>
          <div className="bg-white rounded-xl border p-6">
            <p className="text-sm text-gray-500 mb-1">Completed</p>
            <p className="text-3xl font-bold text-green-600">{completedQuizzes.length}</p>
          </div>
          <div className="bg-white rounded-xl border p-6">
            <p className="text-sm text-gray-500 mb-1">Avg Score</p>
            <p className="text-3xl font-bold text-blue-600">{avgPercentage}%</p>
          </div>
        </div>

        {/* Quiz History */}
        <div className="bg-white rounded-xl border">
          <div className="flex items-center justify-between p-6 border-b">
            <h2 className="text-lg font-semibold text-gray-900">Recent Quizzes</h2>
            {history.length > 0 && !session && (
              <button
                onClick={clearHistory}
                className="text-sm text-red-500 hover:text-red-700 transition"
              >
                Clear History
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <div className="p-12 text-center">
              <div className="text-4xl mb-4">📝</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No quizzes yet</h3>
              <p className="text-gray-500 mb-6">Start your first quiz to see it here.</p>
              <Link
                href="/quiz"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition text-sm"
              >
                Create Your First Quiz
              </Link>
            </div>
          ) : (
            <div className="divide-y">
              {history.map((item, index) => {
                const date = new Date(item.createdAt);
                const qCount = getQuestionCount(item);
                const hasScore = item.score !== undefined;
                const percentage = hasScore && qCount > 0 ? Math.round((item.score! / qCount) * 100) : null;

                return (
                  <div
                    key={item._id || item.id || index}
                    className="flex items-center justify-between p-4 sm:p-6 hover:bg-gray-50 transition"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
                        !hasScore
                          ? 'bg-gray-100 text-gray-400'
                          : percentage! >= 80
                          ? 'bg-green-100 text-green-600'
                          : percentage! >= 60
                          ? 'bg-yellow-100 text-yellow-600'
                          : 'bg-red-100 text-red-600'
                      }`}>
                        {hasScore ? `${percentage}%` : '—'}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{item.subject}</p>
                        <p className="text-sm text-gray-500">
                          {qCount} questions
                          <span className="mx-1.5">·</span>
                          <span className="capitalize">{item.difficulty}</span>
                          <span className="mx-1.5">·</span>
                          {date.toLocaleDateString()}
                          {item.timeTaken !== undefined && (
                            <>
                              <span className="mx-1.5">·</span>
                              {Math.floor(item.timeTaken / 60)}m {item.timeTaken % 60}s
                            </>
                          )}
                        </p>
                      </div>
                    </div>
                    {hasScore ? (
                      <span className="text-sm font-medium text-gray-500">
                        {item.score}/{qCount}
                      </span>
                    ) : (
                      <span className="text-xs px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full font-medium">
                        In progress
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
