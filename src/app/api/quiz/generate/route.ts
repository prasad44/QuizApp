import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { generateQuiz } from '@/lib/claude';
import { generateQuizWithGemini } from '@/lib/gemini';
import { GenerateQuizRequest } from '@/types/quiz';
import { v4 as uuidv4 } from 'uuid';
import dbConnect from '@/lib/mongodb';
import User from '@/lib/models/User';

const FREE_DAILY_LIMIT = 3;

export async function POST(request: NextRequest) {
  try {
    const body: GenerateQuizRequest = await request.json();
    const { subject, difficulty, questionCount, model = 'claude' } = body;

    if (!subject || !subject.trim()) {
      return NextResponse.json({ error: 'Subject is required' }, { status: 400 });
    }

    if (!['easy', 'medium', 'hard'].includes(difficulty)) {
      return NextResponse.json({ error: 'Difficulty must be easy, medium, or hard' }, { status: 400 });
    }

    if (![5, 10, 15, 20].includes(questionCount)) {
      return NextResponse.json({ error: 'Question count must be 5, 10, 15, or 20' }, { status: 400 });
    }

    if (!['claude', 'gemini'].includes(model)) {
      return NextResponse.json({ error: 'Model must be claude or gemini' }, { status: 400 });
    }

    // Check daily limit for authenticated free-tier users
    const session = await getServerSession(authOptions);
    if (session?.user?.id) {
      await dbConnect();
      const user = await User.findById(session.user.id);

      if (user && user.tier === 'free') {
        const today = new Date().toISOString().split('T')[0];

        // Reset count if it's a new day
        if (user.lastQuizDate !== today) {
          user.dailyQuizCount = 0;
          user.lastQuizDate = today;
        }

        if (user.dailyQuizCount >= FREE_DAILY_LIMIT) {
          return NextResponse.json(
            {
              error: `Daily limit reached. Free plan allows ${FREE_DAILY_LIMIT} quizzes per day. Upgrade to Pro for unlimited quizzes.`,
              limitReached: true,
            },
            { status: 429 }
          );
        }

        // Increment count
        user.dailyQuizCount += 1;
        await user.save();
      }
    }

    const questions = model === 'gemini'
      ? await generateQuizWithGemini(subject.trim(), difficulty, questionCount)
      : await generateQuiz(subject.trim(), difficulty, questionCount);

    const quiz = {
      id: uuidv4(),
      subject: subject.trim(),
      difficulty,
      questions,
      createdAt: new Date().toISOString(),
    };

    return NextResponse.json(quiz);
  } catch (error) {
    console.error('Quiz generation error:', error);
    return NextResponse.json(
      { error: 'Failed to generate quiz. Please try again.' },
      { status: 500 }
    );
  }
}
