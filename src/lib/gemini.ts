import { GoogleGenerativeAI } from '@google/generative-ai';
import { Difficulty, Question } from '@/types/quiz';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function generateQuizWithGemini(
  subject: string,
  difficulty: Difficulty,
  questionCount: number
): Promise<Question[]> {
  const difficultyDescriptions: Record<Difficulty, string> = {
    easy: 'basic and introductory level, suitable for beginners',
    medium: 'intermediate level, requiring some knowledge of the subject',
    hard: 'advanced level, requiring deep understanding and critical thinking',
  };

  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

  const prompt = `Generate exactly ${questionCount} multiple choice questions about "${subject}" at ${difficulty} difficulty level (${difficultyDescriptions[difficulty]}).

Each question must have exactly 4 options with only one correct answer.

Return ONLY a valid JSON object in this exact format, with no additional text before or after:
{
  "questions": [
    {
      "question": "The question text here?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": 0,
      "explanation": "Brief explanation of why this is the correct answer."
    }
  ]
}

Rules:
- correctAnswer is the zero-based index (0-3) of the correct option
- Make questions clear and unambiguous
- Vary the position of the correct answer across questions
- Explanations should be concise but informative
- Questions should cover different aspects of the subject`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();

  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Could not parse quiz response from Gemini');
  }

  const parsed = JSON.parse(jsonMatch[0]);

  if (!parsed.questions || !Array.isArray(parsed.questions)) {
    throw new Error('Invalid quiz format from Gemini');
  }

  return parsed.questions.map((q: Question) => ({
    question: q.question,
    options: q.options,
    correctAnswer: q.correctAnswer,
    explanation: q.explanation,
  }));
}
