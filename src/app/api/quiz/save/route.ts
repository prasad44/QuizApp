import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import QuizHistory from '@/lib/models/QuizHistory';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { subject, difficulty, questions, answers, score, totalQuestions, timeTaken } = body;

    if (!subject || !difficulty || !questions || !answers || score === undefined || !totalQuestions) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    await dbConnect();

    const quizHistory = await QuizHistory.create({
      userId: session.user.id,
      subject,
      difficulty,
      questions,
      answers,
      score,
      totalQuestions,
      timeTaken,
    });

    return NextResponse.json({ id: quizHistory._id });
  } catch (error) {
    console.error('Save quiz error:', error);
    return NextResponse.json({ error: 'Failed to save quiz' }, { status: 500 });
  }
}
