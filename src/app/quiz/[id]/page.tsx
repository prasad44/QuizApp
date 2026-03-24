'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Quiz } from '@/types/quiz';
import QuizQuestion from '@/components/QuizQuestion';
import QuizProgress from '@/components/QuizProgress';
import QuizTimer from '@/components/QuizTimer';

export default function QuizPage() {
  const params = useParams();
  const router = useRouter();
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [animating, setAnimating] = useState(false);
  const startTimeRef = useRef(Date.now());

  useEffect(() => {
    const stored = sessionStorage.getItem(`quiz-${params.id}`);
    if (stored) {
      const parsedQuiz: Quiz = JSON.parse(stored);
      setQuiz(parsedQuiz);
      const savedAnswers = sessionStorage.getItem(`quiz-answers-${parsedQuiz.id}`);
      setAnswers(savedAnswers ? JSON.parse(savedAnswers) : new Array(parsedQuiz.questions.length).fill(null));
    } else {
      router.push('/quiz');
    }
  }, [params.id, router]);

  const handleSelectAnswer = useCallback((index: number) => {
    setAnswers(prev => {
      const updated = [...prev];
      updated[currentQuestion] = index;
      return updated;
    });
  }, [currentQuestion]);

  const navigateTo = (index: number) => {
    setAnimating(true);
    setTimeout(() => {
      setCurrentQuestion(index);
      setAnimating(false);
    }, 150);
  };

  const handleNext = () => {
    if (quiz && currentQuestion < quiz.questions.length - 1) {
      navigateTo(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      navigateTo(currentQuestion - 1);
    }
  };

  const handleFinish = () => {
    if (!quiz) return;
    const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
    sessionStorage.setItem(`quiz-answers-${quiz.id}`, JSON.stringify(answers));
    sessionStorage.setItem(`quiz-time-${quiz.id}`, String(elapsed));

    // Update quiz history with score
    const score = quiz.questions.reduce((acc, q, i) => acc + (answers[i] === q.correctAnswer ? 1 : 0), 0);
    const history = JSON.parse(localStorage.getItem('quizHistory') || '[]');
    const idx = history.findIndex((h: { id: string }) => h.id === quiz.id);
    if (idx !== -1) {
      history[idx].score = score;
      history[idx].completedAt = new Date().toISOString();
      localStorage.setItem('quizHistory', JSON.stringify(history));
    }

    router.push(`/quiz/${quiz.id}/results`);
  };

  if (!quiz) {
    return (
      <div className="min-h-[calc(100vh-8rem)] bg-gray-50 flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  const isLastQuestion = currentQuestion === quiz.questions.length - 1;
  const answeredCount = answers.filter(a => a !== null).length;

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-gray-50 flex flex-col items-center p-4 sm:p-6">
      <div className="w-full max-w-2xl">
        {/* Quiz header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-lg font-semibold text-gray-700">
              {quiz.subject}
              <span className="ml-2 text-xs font-medium px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full capitalize">
                {quiz.difficulty}
              </span>
            </h1>
          </div>
          <QuizTimer startTime={startTimeRef.current} />
        </div>

        <QuizProgress current={currentQuestion} total={quiz.questions.length} />

        {/* Question navigation dots */}
        <div className="flex flex-wrap gap-2 mt-4 mb-6 justify-center">
          {quiz.questions.map((_, i) => (
            <button
              key={i}
              onClick={() => navigateTo(i)}
              className={`w-8 h-8 rounded-full text-xs font-medium transition-all ${
                i === currentQuestion
                  ? 'bg-blue-600 text-white scale-110'
                  : answers[i] !== null
                  ? 'bg-blue-100 text-blue-700 hover:bg-blue-200'
                  : 'bg-gray-200 text-gray-500 hover:bg-gray-300'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>

        {/* Question card */}
        <div
          className={`mb-8 bg-white p-6 sm:p-8 rounded-2xl shadow-sm border transition-all duration-150 ${
            animating ? 'opacity-0 translate-x-4' : 'opacity-100 translate-x-0'
          }`}
        >
          <QuizQuestion
            question={quiz.questions[currentQuestion]}
            questionNumber={currentQuestion + 1}
            selectedAnswer={answers[currentQuestion]}
            onSelectAnswer={handleSelectAnswer}
          />
        </div>

        {/* Navigation */}
        <div className="flex justify-between items-center">
          <button
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-gray-700 font-medium rounded-lg border border-gray-300 hover:bg-gray-50 transition disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Previous
          </button>

          <span className="text-sm text-gray-500 hidden sm:block">
            {answeredCount} of {quiz.questions.length} answered
          </span>

          {isLastQuestion ? (
            <button
              onClick={handleFinish}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition"
            >
              Finish Quiz
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </button>
          ) : (
            <button
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition"
            >
              Next
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
