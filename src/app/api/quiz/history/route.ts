import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import dbConnect from '@/lib/mongodb';
import QuizHistory from '@/lib/models/QuizHistory';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    const history = await QuizHistory.find({ userId: session.user.id })
      .sort({ createdAt: -1 })
      .limit(50)
      .select('subject difficulty score totalQuestions timeTaken createdAt')
      .lean();

    return NextResponse.json(history);
  } catch (error) {
    console.error('Fetch history error:', error);
    return NextResponse.json({ error: 'Failed to fetch history' }, { status: 500 });
  }
}
