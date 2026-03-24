import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { createSubscriptionFormData, PAYHERE_BASE_URL } from '@/lib/payhere';
import { v4 as uuidv4 } from 'uuid';

export async function POST() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (session.user.tier === 'pro') {
      return NextResponse.json({ error: 'Already subscribed to Pro' }, { status: 400 });
    }

    const orderId = `QUIZAI-${session.user.id}-${uuidv4().slice(0, 8)}`;
    const formData = createSubscriptionFormData(
      orderId,
      session.user.email || '',
      session.user.name || 'User'
    );

    return NextResponse.json({
      actionUrl: PAYHERE_BASE_URL,
      formData,
    });
  } catch (error) {
    console.error('Checkout error:', error);
    return NextResponse.json({ error: 'Failed to create checkout' }, { status: 500 });
  }
}
