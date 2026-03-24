import crypto from 'crypto';

const PAYHERE_MERCHANT_ID = process.env.PAYHERE_MERCHANT_ID!;
const PAYHERE_MERCHANT_SECRET = process.env.PAYHERE_MERCHANT_SECRET!;
const PAYHERE_MODE = process.env.PAYHERE_MODE || 'sandbox';

export const PAYHERE_BASE_URL =
  PAYHERE_MODE === 'live'
    ? 'https://www.payhere.lk/pay/checkout'
    : 'https://sandbox.payhere.lk/pay/checkout';

export function generatePayHereHash(
  merchantId: string,
  orderId: string,
  amount: string,
  currency: string
): string {
  // PayHere hash: md5(merchant_id + order_id + amount + currency + md5(merchant_secret))
  const merchantSecretHash = crypto
    .createHash('md5')
    .update(PAYHERE_MERCHANT_SECRET)
    .digest('hex')
    .toUpperCase();

  const hash = crypto
    .createHash('md5')
    .update(merchantId + orderId + amount + currency + merchantSecretHash)
    .digest('hex')
    .toUpperCase();

  return hash;
}

export function verifyPayHereNotification(
  merchantId: string,
  orderId: string,
  payHereAmount: string,
  payHereCurrency: string,
  statusCode: string,
  receivedMd5sig: string
): boolean {
  const merchantSecretHash = crypto
    .createHash('md5')
    .update(PAYHERE_MERCHANT_SECRET)
    .digest('hex')
    .toUpperCase();

  const localMd5sig = crypto
    .createHash('md5')
    .update(
      merchantId +
        orderId +
        payHereAmount +
        payHereCurrency +
        statusCode +
        merchantSecretHash
    )
    .digest('hex')
    .toUpperCase();

  return localMd5sig === receivedMd5sig.toUpperCase();
}

export interface PayHereFormData {
  merchant_id: string;
  return_url: string;
  cancel_url: string;
  notify_url: string;
  order_id: string;
  items: string;
  currency: string;
  amount: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  hash: string;
  recurrence?: string;
  duration?: string;
}

export function createSubscriptionFormData(
  orderId: string,
  email: string,
  name: string
): PayHereFormData {
  const amount = '499.00';
  const currency = 'LKR';

  const [firstName, ...lastNameParts] = name.split(' ');
  const lastName = lastNameParts.join(' ') || firstName;

  const hash = generatePayHereHash(PAYHERE_MERCHANT_ID, orderId, amount, currency);

  const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';

  return {
    merchant_id: PAYHERE_MERCHANT_ID,
    return_url: `${baseUrl}/payment/success`,
    cancel_url: `${baseUrl}/payment/cancel`,
    notify_url: `${baseUrl}/api/webhooks/payhere`,
    order_id: orderId,
    items: 'QuizAI Pro Subscription',
    currency,
    amount,
    first_name: firstName,
    last_name: lastName,
    email,
    phone: '',
    address: '',
    city: '',
    country: 'Sri Lanka',
    hash,
    recurrence: '1 Month',
    duration: 'Forever',
  };
}
