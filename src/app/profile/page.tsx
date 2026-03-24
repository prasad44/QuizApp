'use client';

import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';

interface QuizStats {
  totalQuizzes: number;
  avgScore: number;
  topSubject: string | null;
  totalTimePlayed: number;
}

export default function ProfilePage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState<QuizStats>({
    totalQuizzes: 0,
    avgScore: 0,
    topSubject: null,
    totalTimePlayed: 0,
  });

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/auth/signin?callbackUrl=/profile');
    }
  }, [status, router]);

  useEffect(() => {
    if (!session?.user?.id) return;

    fetch('/api/quiz/history')
      .then((res) => res.json())
      .then((data) => {
        if (!Array.isArray(data) || data.length === 0) return;

        const totalQuizzes = data.length;
        const totalScore = data.reduce((acc: number, q: { score?: number }) => acc + (q.score || 0), 0);
        const totalQuestions = data.reduce((acc: number, q: { totalQuestions?: number }) => acc + (q.totalQuestions || 0), 0);
        const avgScore = totalQuestions > 0 ? Math.round((totalScore / totalQuestions) * 100) : 0;

        // Find top subject
        const subjectCounts: Record<string, number> = {};
        data.forEach((q: { subject: string }) => {
          subjectCounts[q.subject] = (subjectCounts[q.subject] || 0) + 1;
        });
        const topSubject = Object.entries(subjectCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || null;

        const totalTimePlayed = data.reduce((acc: number, q: { timeTaken?: number }) => acc + (q.timeTaken || 0), 0);

        setStats({ totalQuizzes, avgScore, topSubject, totalTimePlayed });
      })
      .catch(() => {});
  }, [session]);

  if (status === 'loading') {
    return (
      <div className="min-h-[calc(100vh-8rem)] bg-gray-50 flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!session) return null;

  const formatTime = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    const m = Math.floor(seconds / 60);
    if (m < 60) return `${m}m`;
    const h = Math.floor(m / 60);
    return `${h}h ${m % 60}m`;
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-gray-50 p-4 sm:p-6">
      <div className="max-w-2xl mx-auto">
        {/* Profile Card */}
        <div className="bg-white rounded-2xl border p-8 mb-6 text-center">
          {session.user.image ? (
            <Image
              src={session.user.image}
              alt={session.user.name || 'User'}
              width={80}
              height={80}
              className="rounded-full mx-auto mb-4"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-blue-600 flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
              {session.user.name?.charAt(0) || 'U'}
            </div>
          )}
          <h1 className="text-2xl font-bold text-gray-900">{session.user.name}</h1>
          <p className="text-gray-500 mt-1">{session.user.email}</p>
          <span className="inline-block mt-3 text-sm px-3 py-1 bg-blue-100 text-blue-700 rounded-full font-medium capitalize">
            {session.user.tier || 'free'} plan
          </span>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl border p-4 text-center">
            <p className="text-2xl font-bold text-gray-900">{stats.totalQuizzes}</p>
            <p className="text-xs text-gray-500 mt-1">Quizzes Taken</p>
          </div>
          <div className="bg-white rounded-xl border p-4 text-center">
            <p className="text-2xl font-bold text-blue-600">{stats.avgScore}%</p>
            <p className="text-xs text-gray-500 mt-1">Avg Score</p>
          </div>
          <div className="bg-white rounded-xl border p-4 text-center">
            <p className="text-2xl font-bold text-indigo-600 truncate">{stats.topSubject || '—'}</p>
            <p className="text-xs text-gray-500 mt-1">Top Subject</p>
          </div>
          <div className="bg-white rounded-xl border p-4 text-center">
            <p className="text-2xl font-bold text-violet-600">{formatTime(stats.totalTimePlayed)}</p>
            <p className="text-xs text-gray-500 mt-1">Time Played</p>
          </div>
        </div>

        {/* Subscription */}
        <div className="bg-white rounded-xl border p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Subscription</h2>
          {(session.user.tier || 'free') === 'pro' ? (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-2 h-2 bg-green-500 rounded-full" />
                <span className="text-sm font-medium text-green-700">Pro Plan Active</span>
              </div>
              <p className="text-sm text-gray-500">
                You have unlimited access to all features. Your subscription renews monthly via PayHere.
              </p>
            </div>
          ) : (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-2 h-2 bg-gray-400 rounded-full" />
                <span className="text-sm font-medium text-gray-600">Free Plan</span>
              </div>
              <p className="text-sm text-gray-500 mb-4">
                You are limited to 3 quizzes per day. Upgrade to Pro for unlimited access.
              </p>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition"
              >
                Upgrade to Pro
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Link>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="bg-white rounded-xl border divide-y">
          <Link
            href="/dashboard"
            className="flex items-center justify-between p-4 hover:bg-gray-50 transition"
          >
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <span className="text-sm font-medium text-gray-700">View Quiz History</span>
            </div>
            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
          <Link
            href="/quiz"
            className="flex items-center justify-between p-4 hover:bg-gray-50 transition"
          >
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span className="text-sm font-medium text-gray-700">Start New Quiz</span>
            </div>
            <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
          <button
            onClick={() => signOut({ callbackUrl: '/' })}
            className="flex items-center gap-3 w-full p-4 hover:bg-red-50 transition text-left"
          >
            <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span className="text-sm font-medium text-red-600">Sign Out</span>
          </button>
        </div>
      </div>
    </div>
  );
}
