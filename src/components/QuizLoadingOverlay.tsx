'use client';

import { useState, useEffect } from 'react';

const loadingMessages = [
  'Analyzing the subject...',
  'Crafting questions...',
  'Generating answer options...',
  'Adding explanations...',
  'Almost ready...',
];

interface QuizLoadingOverlayProps {
  subject: string;
}

export default function QuizLoadingOverlay({ subject }: QuizLoadingOverlayProps) {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => (prev + 1) % loadingMessages.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-gray-50 flex flex-col items-center justify-center p-6">
      <div className="text-center animate-fade-in">
        <div className="relative w-20 h-20 mx-auto mb-8">
          <div className="absolute inset-0 border-4 border-blue-200 rounded-full" />
          <div className="absolute inset-0 border-4 border-blue-600 rounded-full border-t-transparent animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center text-2xl">🧠</div>
        </div>

        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Generating Your Quiz
        </h2>
        <p className="text-gray-500 mb-6">
          Creating questions about <span className="font-medium text-blue-600">{subject}</span>
        </p>

        <p className="text-sm text-gray-400 animate-pulse">
          {loadingMessages[messageIndex]}
        </p>

        <div className="mt-8 max-w-sm mx-auto space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="skeleton h-4 w-full" />
              <div className="skeleton h-4 w-3/4" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
