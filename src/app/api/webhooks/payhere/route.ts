import { NextRequest, NextResponse } from 'next/server';
import { verifyPayHereNotification } from '@/lib/payhere';
import dbConnect from '@/lib/mongodb';
import User from '@/lib/models/User';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();

    const merchantId = formData.get('merchant_id') as string;
    const orderId = formData.get('order_id') as string;
    const payHereAmount = formData.get('payhere_amount') as string;
    const payHereCurrency = formData.get('payhere_currency') as string;
    const statusCode = formData.get('status_code') as string;
    const md5sig = formData.get('md5sig') as string;

    console.log('PayHere webhook received:', { orderId, statusCode });

    // Verify the notification is authentic
    const isValid = verifyPayHereNotification(
      merchantId,
      orderId,
      payHereAmount,
      payHereCurrency,
      statusCode,
      md5sig
    );

    if (!isValid) {
      console.error('PayHere webhook: invalid signature');
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    // Extract userId from orderId (format: QUIZAI-{userId}-{uuid})
    const parts = orderId.split('-');
    const userId = parts.slice(1, -1).join('-');

    if (!userId) {
      console.error('PayHere webhook: could not extract userId from orderId:', orderId);
      return NextResponse.json({ error: 'Invalid order ID' }, { status: 400 });
    }

    await dbConnect();

    // Status codes: 2 = success, 0 = pending, -1 = canceled, -2 = failed, -3 = charged back
    if (statusCode === '2') {
      // Payment successful — upgrade user to Pro
      const expiry = new Date();
      expiry.setMonth(expiry.getMonth() + 1);

      await User.findByIdAndUpdate(userId, {
        tier: 'pro',
        subscriptionExpiry: expiry,
      });

      console.log(`User ${userId} upgraded to Pro until ${expiry.toISOString()}`);
    } else if (statusCode === '-1' || statusCode === '-2' || statusCode === '-3') {
      // Payment failed/canceled/charged back — downgrade to free
      await User.findByIdAndUpdate(userId, {
        tier: 'free',
        $unset: { subscriptionExpiry: 1 },
      });

      console.log(`User ${userId} downgraded to Free (status: ${statusCode})`);
    }

    return NextResponse.json({ status: 'ok' });
  } catch (error) {
    console.error('PayHere webhook error:', error);
    return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 });
  }
}
