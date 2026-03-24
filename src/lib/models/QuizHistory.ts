import mongoose, { Schema, models } from 'mongoose';

export interface IQuizHistory {
  _id: string;
  userId: string;
  subject: string;
  difficulty: 'easy' | 'medium' | 'hard';
  questions: {
    question: string;
    options: string[];
    correctAnswer: number;
    explanation: string;
  }[];
  answers: (number | null)[];
  score: number;
  totalQuestions: number;
  timeTaken?: number;
  createdAt: Date;
}

const QuizHistorySchema = new Schema<IQuizHistory>(
  {
    userId: { type: String, required: true, index: true },
    subject: { type: String, required: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], required: true },
    questions: [
      {
        question: { type: String, required: true },
        options: [{ type: String }],
        correctAnswer: { type: Number, required: true },
        explanation: { type: String, required: true },
      },
    ],
    answers: [{ type: Schema.Types.Mixed }],
    score: { type: Number, required: true },
    totalQuestions: { type: Number, required: true },
    timeTaken: { type: Number },
  },
  { timestamps: true }
);

const QuizHistory = models.QuizHistory || mongoose.model<IQuizHistory>('QuizHistory', QuizHistorySchema);
export default QuizHistory;
