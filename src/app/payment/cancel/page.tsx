import Link from 'next/link';

export default function PaymentCancelPage() {
  return (
    <div className="min-h-[calc(100vh-8rem)] bg-gray-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center animate-slide-up">
        <div className="bg-white rounded-2xl border p-8">
          <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Payment Cancelled</h1>
          <p className="text-gray-500 mb-6">
            Your payment was not completed. You can try again anytime.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/pricing"
              className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition"
            >
              View Plans
            </Link>
            <Link
              href="/quiz"
              className="px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition"
            >
              Continue Free
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
