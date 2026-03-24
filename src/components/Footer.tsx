export default function Footer() {
  return (
    <footer className="bg-gray-50 border-t border-gray-200 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-lg">🧠</span>
            <span className="text-sm font-semibold text-gray-700">QuizAI</span>
          </div>
          <p className="text-sm text-gray-500">
            Powered by Claude AI. Built with Next.js.
          </p>
        </div>
      </div>
    </footer>
  );
}
