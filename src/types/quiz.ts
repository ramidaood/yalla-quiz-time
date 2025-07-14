export interface QuizOption {
  label: string;
  text: string;
}

export interface QuizQuestion {
  question: string;
  options: QuizOption[];
  answer: string;
}

export interface SessionData {
  totalQuestions: number;
  correctAnswers: number;
  wrongQuestions: QuizQuestion[];
  correctQuestions: QuizQuestion[];
  userAnswers: { [questionText: string]: string };
  completedAt: string;
  completed: boolean;
}

export interface WrongQuestionTracker {
  [questionText: string]: {
    question: QuizQuestion;
    wrongCount: number;
    lastAttempt: 'correct' | 'wrong' | null;
    userAnswer?: string;
  }
} 