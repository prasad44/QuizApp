'use client';

import { Quiz } from '@/types/quiz';

interface QuizResultsProps {
  quiz: Quiz;
  answers: (number | null)[];
}

export default function QuizResults({ quiz, answers }: QuizResultsProps) {
  const score = quiz.questions.reduce((acc, q, i) => {
    return acc + (answers[i] === q.correctAnswer ? 1 : 0);
  }, 0);

  const percentage = Math.round((score / quiz.questions.length) * 100);

  const getScoreColor = () => {
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreMessage = () => {
    if (percentage >= 80) return 'Excellent!';
    if (percentage >= 60) return 'Good job!';
    if (percentage >= 40) return 'Keep practicing!';
    return 'Better luck next time!';
  };

  return (
    <div className="w-full max-w-2xl space-y-8">
      <div className="text-center p-8 bg-white rounded-2xl shadow-sm border">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{getScoreMessage()}</h2>
        <p className={`text-5xl font-bold ${getScoreColor()} mb-2`}>
          {score}/{quiz.questions.length}
        </p>
        <p className="text-gray-500 text-lg">{percentage}% correct</p>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Review Answers</h3>
        {quiz.questions.map((question, index) => {
          const userAnswer = answers[index];
          const isCorrect = userAnswer === question.correctAnswer;

          return (
            <div
              key={index}
              className={`p-5 rounded-xl border-2 ${
                isCorrect ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'
              }`}
            >
              <div className="flex items-start gap-3 mb-3">
                <span
                  className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white ${
                    isCorrect ? 'bg-green-500' : 'bg-red-500'
                  }`}
                >
                  {isCorrect ? '✓' : '✗'}
                </span>
                <p className="font-medium text-gray-900">{index + 1}. {question.question}</p>
              </div>

              <div className="ml-9 space-y-1">
                {userAnswer !== null && !isCorrect && (
                  <p className="text-red-700 text-sm">
                    Your answer: <span className="font-medium">{question.options[userAnswer]}</span>
                  </p>
                )}
                <p className="text-green-700 text-sm">
                  Correct answer: <span className="font-medium">{question.options[question.correctAnswer]}</span>
                </p>
                <p className="text-gray-600 text-sm mt-2 italic">
                  {question.explanation}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
