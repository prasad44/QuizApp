'use client';

import { useState } from 'react';
import { Difficulty, AIModel } from '@/types/quiz';

interface QuizSetupFormProps {
  onSubmit: (subject: string, difficulty: Difficulty, questionCount: number, model: AIModel) => void;
  isLoading: boolean;
}

const difficultyConfig: { value: Difficulty; label: string; description: string }[] = [
  { value: 'easy', label: 'Easy', description: 'Beginner friendly' },
  { value: 'medium', label: 'Medium', description: 'Some knowledge needed' },
  { value: 'hard', label: 'Hard', description: 'Expert level' },
];

const modelConfig: { value: AIModel; label: string; icon: string; description: string }[] = [
  { value: 'claude', label: 'Claude', icon: '🟣', description: 'Anthropic' },
  { value: 'gemini', label: 'Gemini', icon: '🔵', description: 'Google' },
];

export default function QuizSetupForm({ onSubmit, isLoading }: QuizSetupFormProps) {
  const [subject, setSubject] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [questionCount, setQuestionCount] = useState(10);
  const [model, setModel] = useState<AIModel>('claude');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) return;
    onSubmit(subject, difficulty, questionCount, model);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-md space-y-6 bg-white p-6 sm:p-8 rounded-2xl shadow-sm border">
      <div>
        <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-2">
          Subject
        </label>
        <input
          id="subject"
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="e.g., JavaScript, World History, Biology..."
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition text-gray-900"
          disabled={isLoading}
          autoFocus
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          AI Model
        </label>
        <div className="grid grid-cols-2 gap-3">
          {modelConfig.map((m) => (
            <button
              key={m.value}
              type="button"
              onClick={() => setModel(m.value)}
              className={`py-3 px-4 rounded-lg font-medium transition text-center ${
                model === m.value
                  ? 'bg-blue-600 text-white ring-2 ring-blue-600 ring-offset-2'
                  : 'bg-gray-50 text-gray-700 hover:bg-gray-100 border border-gray-200'
              }`}
              disabled={isLoading}
            >
              <span className="block text-lg">{m.icon}</span>
              <span className="block text-sm mt-1">{m.label}</span>
              <span className={`block text-xs mt-0.5 ${
                model === m.value ? 'text-blue-200' : 'text-gray-400'
              }`}>
                {m.description}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Difficulty
        </label>
        <div className="grid grid-cols-3 gap-3">
          {difficultyConfig.map((d) => (
            <button
              key={d.value}
              type="button"
              onClick={() => setDifficulty(d.value)}
              className={`py-3 px-2 rounded-lg font-medium transition text-center ${
                difficulty === d.value
                  ? 'bg-blue-600 text-white ring-2 ring-blue-600 ring-offset-2'
                  : 'bg-gray-50 text-gray-700 hover:bg-gray-100 border border-gray-200'
              }`}
              disabled={isLoading}
            >
              <span className="block text-sm">{d.label}</span>
              <span className={`block text-xs mt-0.5 ${
                difficulty === d.value ? 'text-blue-200' : 'text-gray-400'
              }`}>
                {d.description}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Number of Questions
        </label>
        <div className="grid grid-cols-4 gap-3">
          {[5, 10, 15, 20].map((count) => (
            <button
              key={count}
              type="button"
              onClick={() => setQuestionCount(count)}
              className={`py-3 rounded-lg font-medium transition ${
                questionCount === count
                  ? 'bg-blue-600 text-white ring-2 ring-blue-600 ring-offset-2'
                  : 'bg-gray-50 text-gray-700 hover:bg-gray-100 border border-gray-200'
              }`}
              disabled={isLoading}
            >
              {count}
            </button>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={isLoading || !subject.trim()}
        className="w-full py-3.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        Generate Quiz
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
        </svg>
      </button>
    </form>
  );
}
