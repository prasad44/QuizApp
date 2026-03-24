export type Difficulty = 'easy' | 'medium' | 'hard';

export interface Question {
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface Quiz {
  id: string;
  subject: string;
  difficulty: Difficulty;
  questions: Question[];
  createdAt: string;
}

export interface QuizAttempt {
  quizId: string;
  answers: (number | null)[];
  score: number;
  totalQuestions: number;
  completedAt: string;
}

export type AIModel = 'claude' | 'gemini';

export interface GenerateQuizRequest {
  subject: string;
  difficulty: Difficulty;
  questionCount: number;
  model: AIModel;
}
