import Link from 'next/link';

export default function PaymentSuccessPage() {
  return (
    <div className="min-h-[calc(100vh-8rem)] bg-gray-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center animate-slide-up">
        <div className="bg-white rounded-2xl border p-8">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Payment Successful!</h1>
          <p className="text-gray-500 mb-6">
            Welcome to QuizAI Pro! You now have unlimited access to all features.
          </p>
          <div className="bg-blue-50 rounded-lg p-4 mb-6 text-sm text-blue-700">
            Your Pro subscription is now active. Enjoy unlimited quizzes!
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/quiz"
              className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition"
            >
              Start a Quiz
            </Link>
            <Link
              href="/dashboard"
              className="px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition"
            >
              Go to Dashboard
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
