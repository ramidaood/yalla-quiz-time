
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, RotateCcw, Upload } from 'lucide-react';

interface QuizOption {
  label: string;
  text: string;
}

interface QuizQuestion {
  question: string;
  options: QuizOption[];
  answer: string;
}

const QuizApp = () => {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string>('');
  const [showResult, setShowResult] = useState(false);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [wrongQuestions, setWrongQuestions] = useState<QuizQuestion[]>([]);
  const [isRetryMode, setIsRetryMode] = useState(false);
  const [allQuestionsCorrect, setAllQuestionsCorrect] = useState(false);
  const [quizStarted, setQuizStarted] = useState(false);

  // Sample Hebrew quiz data
  const sampleQuestions: QuizQuestion[] = [
    {
      question: "מהי בירת ישראל?",
      options: [
        { label: "א", text: "ירושלים" },
        { label: "ב", text: "תל אביב" },
        { label: "ג", text: "חיפה" },
        { label: "ד", text: "באר שבע" }
      ],
      answer: "א"
    },
    {
      question: "איזה ים נמצא ממערב לישראל?",
      options: [
        { label: "א", text: "הים השחור" },
        { label: "ב", text: "הים האדום" },
        { label: "ג", text: "הים התיכון" },
        { label: "ד", text: "הים המלח" }
      ],
      answer: "ג"
    },
    {
      question: "מהו השם העברי למדינת ישראל?",
      options: [
        { label: "א", text: "פלשתינה" },
        { label: "ב", text: "ישראל" },
        { label: "ג", text: "יהודה" },
        { label: "ד", text: "ציון" }
      ],
      answer: "ב"
    },
    {
      question: "איזה נהר הוא הארוך ביותר בישראל?",
      options: [
        { label: "א", text: "נהר הירדן" },
        { label: "ב", text: "נהר הירקון" },
        { label: "ג", text: "נהר הקישון" },
        { label: "ד", text: "נהר האלכסנדר" }
      ],
      answer: "א"
    }
  ];

  const shuffleArray = <T,>(array: T[]): T[] => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const loadSampleQuestions = () => {
    const shuffledQuestions = shuffleArray(sampleQuestions);
    setQuestions(shuffledQuestions);
    setQuizStarted(true);
    resetQuiz();
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const jsonData = JSON.parse(e.target?.result as string);
          if (Array.isArray(jsonData) && jsonData.length > 0) {
            const shuffledQuestions = shuffleArray(jsonData);
            setQuestions(shuffledQuestions);
            setQuizStarted(true);
            resetQuiz();
          } else {
            alert('קובץ JSON לא תקין. אנא וודא שהקובץ מכיל מערך של שאלות.');
          }
        } catch (error) {
          alert('שגיאה בקריאת הקובץ. אנא וודא שהקובץ הוא JSON תקין.');
        }
      };
      reader.readAsText(file);
    }
  };

  const resetQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswer('');
    setShowResult(false);
    setCorrectAnswers(0);
    setWrongQuestions([]);
    setIsRetryMode(false);
    setAllQuestionsCorrect(false);
  };

  const handleAnswerSelect = (answer: string) => {
    setSelectedAnswer(answer);
  };

  const handleSubmitAnswer = () => {
    const currentQuestion = questions[currentQuestionIndex];
    const isCorrect = selectedAnswer === currentQuestion.answer;
    
    if (isCorrect) {
      setCorrectAnswers(prev => prev + 1);
    } else {
      // Add to wrong questions if not already there
      if (!wrongQuestions.some(q => q.question === currentQuestion.question)) {
        setWrongQuestions(prev => [...prev, currentQuestion]);
      }
    }

    setShowResult(true);

    setTimeout(() => {
      if (currentQuestionIndex < questions.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
        setSelectedAnswer('');
        setShowResult(false);
      } else {
        // First round completed
        if (wrongQuestions.length > 0 || (!isCorrect && !wrongQuestions.some(q => q.question === currentQuestion.question))) {
          // Start retry mode with wrong questions
          const updatedWrongQuestions = isCorrect ? wrongQuestions : [...wrongQuestions, currentQuestion];
          setQuestions(shuffleArray(updatedWrongQuestions));
          setCurrentQuestionIndex(0);
          setSelectedAnswer('');
          setShowResult(false);
          setIsRetryMode(true);
        } else {
          // All questions answered correctly
          setAllQuestionsCorrect(true);
        }
      }
    }, 2000);
  };

  const handleRetryComplete = () => {
    if (wrongQuestions.length === 0) {
      setAllQuestionsCorrect(true);
    } else {
      // Continue with remaining wrong questions
      setQuestions(shuffleArray(wrongQuestions));
      setCurrentQuestionIndex(0);
      setSelectedAnswer('');
      setShowResult(false);
    }
  };

  const restartQuiz = () => {
    const shuffledQuestions = shuffleArray(questions);
    setQuestions(shuffledQuestions);
    resetQuiz();
  };

  if (!quizStarted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex items-center justify-center p-4" dir="rtl">
        <Card className="w-full max-w-md mx-auto shadow-lg">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-gray-800 mb-2">
              חידון בעברית
            </CardTitle>
            <p className="text-gray-600">העלה קובץ JSON או התחל עם שאלות לדוגמה</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <label className="block">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-orange-400 transition-colors cursor-pointer">
                  <Upload className="mx-auto h-8 w-8 text-gray-400 mb-2" />
                  <span className="text-sm text-gray-600">לחץ כדי להעלות קובץ JSON</span>
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>
              </label>
              
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-gray-300" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">או</span>
                </div>
              </div>

              <Button 
                onClick={loadSampleQuestions}
                className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white"
              >
                התחל עם שאלות לדוגמה
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (allQuestionsCorrect) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center p-4" dir="rtl">
        <Card className="w-full max-w-md mx-auto shadow-lg">
          <CardContent className="text-center p-8">
            <CheckCircle className="mx-auto h-16 w-16 text-green-500 mb-4" />
            <h2 className="text-2xl font-bold text-gray-800 mb-2">כל הכבוד! 🎉</h2>
            <p className="text-gray-600 mb-6">ענית נכון על כל השאלות!</p>
            <Button 
              onClick={restartQuiz}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white"
            >
              <RotateCcw className="ml-2 h-4 w-4" />
              התחל מחדש
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4" dir="rtl">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <Badge variant="secondary" className="text-sm">
              {isRetryMode ? 'חזרה על שגיאות' : 'סיבוב ראשון'}
            </Badge>
            <span className="text-sm text-gray-600">
              שאלה {currentQuestionIndex + 1} מתוך {questions.length}
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl font-semibold text-gray-800 leading-relaxed">
              {currentQuestion.question}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {showResult ? (
              <div className="text-center py-8">
                <div className="mb-4">
                  {selectedAnswer === currentQuestion.answer ? (
                    <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
                  ) : (
                    <XCircle className="mx-auto h-16 w-16 text-red-500" />
                  )}
                </div>
                <p className="text-lg font-semibold mb-2">
                  {selectedAnswer === currentQuestion.answer ? 'נכון! 🎉' : 'לא נכון 😔'}
                </p>
                {selectedAnswer !== currentQuestion.answer && (
                  <p className="text-gray-600">
                    התשובה הנכונה: {currentQuestion.options.find(opt => opt.label === currentQuestion.answer)?.text}
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {currentQuestion.options.map((option) => (
                  <button
                    key={option.label}
                    onClick={() => handleAnswerSelect(option.label)}
                    className={`w-full p-4 text-right rounded-lg border-2 transition-all duration-200 ${
                      selectedAnswer === option.label
                        ? 'border-blue-500 bg-blue-50 shadow-md'
                        : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-lg">{option.text}</span>
                      <span className="text-sm font-semibold bg-gray-100 rounded-full w-8 h-8 flex items-center justify-center">
                        {option.label}
                      </span>
                    </div>
                  </button>
                ))}
                
                <Button
                  onClick={handleSubmitAnswer}
                  disabled={!selectedAnswer}
                  className="w-full mt-6 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white disabled:opacity-50"
                >
                  אשר תשובה
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default QuizApp;
