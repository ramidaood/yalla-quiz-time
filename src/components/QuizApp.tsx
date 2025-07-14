
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { CheckCircle, XCircle, RotateCcw, ArrowRight, ArrowLeft, BookOpen } from 'lucide-react';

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
  const [correctQuestions, setCorrectQuestions] = useState<QuizQuestion[]>([]);
  const [userAnswers, setUserAnswers] = useState<{ [questionText: string]: string }>({});
  const [isRetryMode, setIsRetryMode] = useState(false);
  const [allQuestionsCorrect, setAllQuestionsCorrect] = useState(false);
  const [quizStarted, setQuizStarted] = useState(false);
  const [showTracker, setShowTracker] = useState(false);
  const [sessionData, setSessionData] = useState<{
    totalQuestions: number;
    correctAnswers: number;
    wrongQuestions: QuizQuestion[];
    correctQuestions: QuizQuestion[];
    userAnswers: { [questionText: string]: string }; // Track user's answers
    completedAt: string;
    completed: boolean;
  } | null>(null);

  // Track wrong questions across all sessions
  const [wrongQuestionsTracker, setWrongQuestionsTracker] = useState<{
    [questionText: string]: {
      question: QuizQuestion;
      wrongCount: number;
      lastAttempt: 'correct' | 'wrong' | null;
      userAnswer?: string; // Track user's wrong answer
    }
  }>({});

  // Load and update wrong questions tracker
  const updateWrongQuestionsTracker = () => {
    const sessions = loadSessionData();
    
    const tracker: {
      [questionText: string]: {
        question: QuizQuestion;
        wrongCount: number;
        lastAttempt: 'correct' | 'wrong' | null;
        userAnswer?: string;
      }
    } = {};

    // Process sessions in chronological order to get the most recent status
    sessions.forEach((session: any) => {
      // Track wrong questions from this session
      if (session.wrongQuestions && session.wrongQuestions.length > 0) {
        session.wrongQuestions.forEach((wrongQuestion: QuizQuestion) => {
          const questionText = wrongQuestion.question;
          const userAnswer = session.userAnswers?.[questionText];
          
          if (!tracker[questionText]) {
            tracker[questionText] = {
              question: wrongQuestion,
              wrongCount: 0,
              lastAttempt: null
            };
          }
          tracker[questionText].wrongCount++;
          tracker[questionText].lastAttempt = 'wrong';
          if (userAnswer) {
            tracker[questionText].userAnswer = userAnswer;
          }
        });
      }

      // Track correct questions from this session (if available)
      if (session.correctQuestions && session.correctQuestions.length > 0) {
        session.correctQuestions.forEach((correctQuestion: QuizQuestion) => {
          const questionText = correctQuestion.question;
          if (!tracker[questionText]) {
            tracker[questionText] = {
              question: correctQuestion,
              wrongCount: 0,
              lastAttempt: null
            };
          }
          // Mark as correct, overriding any previous wrong status
          tracker[questionText].lastAttempt = 'correct';
        });
      }
    });

    setWrongQuestionsTracker(tracker);
  };

  const shuffleArray = <T,>(array: T[]): T[] => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const loadSampleQuestions = () => {
    // Load wrong questions from tracker
    updateWrongQuestionsTracker();
    const wrongQuestionsList = Object.values(wrongQuestionsTracker)
      .filter(item => item.lastAttempt === 'wrong')
      .map(item => item.question);
    
    if (wrongQuestionsList.length > 0) {
      const shuffledQuestions = shuffleArray(wrongQuestionsList);
      setQuestions(shuffledQuestions);
      setQuizStarted(true);
      resetQuiz();
    } else {
      alert('אין שאלות שגויות זמינות. התחל חידון רגיל כדי לצבור שאלות שגויות.');
    }
  };

  const loadQuestionsFromFile = async (filename: string) => {
    try {
      const response = await fetch(`/${filename}`);
      if (!response.ok) {
        throw new Error(`Failed to load ${filename}`);
      }
      const jsonData = await response.json();
      
      // Handle the new JSON structure with questions array
      let questionsArray = jsonData;
      if (jsonData.questions && Array.isArray(jsonData.questions)) {
        questionsArray = jsonData.questions;
      }
      
      if (Array.isArray(questionsArray) && questionsArray.length > 0) {
        // Transform the new format to match our expected structure
        const validQuestions = questionsArray
          .filter(item => 
            item && 
            typeof item.question === 'string' && 
            Array.isArray(item.options) && 
            item.options.length >= 2 && // Ensure at least 2 options
            item.options.every(option => 
              typeof option === 'string' && 
              option.trim().length > 0 // Ensure option text is not empty
            ) &&
            item.correct_answer && 
            typeof item.correct_answer === 'string'
          )
          .map(item => ({
            question: item.question,
            options: item.options.map((text, index) => ({
              label: ['א', 'ב', 'ג', 'ד'][index], // Hebrew letters
              text: text
            })),
            answer: item.correct_answer
          }));
        
        if (validQuestions.length > 0) {
          console.log(`Loaded ${validQuestions.length} valid questions out of ${jsonData.length} total questions`);
          const shuffledQuestions = shuffleArray(validQuestions);
          setQuestions(shuffledQuestions);
          setQuizStarted(true);
          resetQuiz();
        } else {
          alert('לא נמצאו שאלות תקינות בקובץ.');
        }
      } else {
        alert('קובץ JSON לא תקין. אנא וודא שהקובץ מכיל מערך של שאלות.');
      }
    } catch (error) {
      console.error('Error loading questions:', error);
      alert('שגיאה בטעינת השאלות. אנא נסה שוב.');
    }
  };

  const resetQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswer('');
    setShowResult(false);
    setCorrectAnswers(0);
    setWrongQuestions([]);
    setCorrectQuestions([]);
    setUserAnswers({});
    setIsRetryMode(false);
    setAllQuestionsCorrect(false);
  };

  const handleAnswerSelect = (answer: string) => {
    setSelectedAnswer(answer);
  };

  const handleSubmitAnswer = () => {
    const currentQuestion = questions[currentQuestionIndex];
    const isCorrect = selectedAnswer === currentQuestion.answer;
    
    // Track user's answer
    setUserAnswers(prev => ({
      ...prev,
      [currentQuestion.question]: selectedAnswer
    }));
    
    if (isCorrect) {
      setCorrectAnswers(prev => prev + 1);
      // Add to correct questions if not already there
      if (!correctQuestions.some(q => q.question === currentQuestion.question)) {
        setCorrectQuestions(prev => [...prev, currentQuestion]);
      }
      // Update tracker - mark as correct
      setWrongQuestionsTracker(prev => ({
        ...prev,
        [currentQuestion.question]: {
          question: currentQuestion,
          wrongCount: prev[currentQuestion.question]?.wrongCount || 0,
          lastAttempt: 'correct'
        }
      }));
    } else {
      // Add to wrong questions if not already there
      if (!wrongQuestions.some(q => q.question === currentQuestion.question)) {
        setWrongQuestions(prev => [...prev, currentQuestion]);
      }
      // Update tracker - mark as wrong
      setWrongQuestionsTracker(prev => ({
        ...prev,
        [currentQuestion.question]: {
          question: currentQuestion,
          wrongCount: (prev[currentQuestion.question]?.wrongCount || 0) + 1,
          lastAttempt: 'wrong'
        }
      }));
    }

    setShowResult(true);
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

  // Save session data to localStorage
  const saveSessionData = (data: {
    totalQuestions: number;
    correctAnswers: number;
    wrongQuestions: QuizQuestion[];
    correctQuestions: QuizQuestion[]; // Add tracking of correct questions
    userAnswers: { [questionText: string]: string }; // Track user's answers
    completedAt: string;
    completed: boolean;
  }) => {
    const existingData = localStorage.getItem('quizSessions');
    const sessions = existingData ? JSON.parse(existingData) : [];
    sessions.push(data);
    localStorage.setItem('quizSessions', JSON.stringify(sessions));
  };

  // Load session data from localStorage
  const loadSessionData = () => {
    const data = localStorage.getItem('quizSessions');
    return data ? JSON.parse(data) : [];
  };

  const restartQuiz = () => {
    const shuffledQuestions = shuffleArray(questions);
    setQuestions(shuffledQuestions);
    resetQuiz();
  };

  // Load tracker data on component mount
  useEffect(() => {
    updateWrongQuestionsTracker();
  }, []);

  const goBackToMenu = () => {
    // Save current session data if quiz is in progress
    if (quizStarted && questions.length > 0 && currentQuestionIndex > 0) {
      const currentSessionData = {
        totalQuestions: questions.length,
        correctAnswers: correctAnswers,
        wrongQuestions: wrongQuestions,
        correctQuestions: [], // Empty for incomplete sessions
        userAnswers: userAnswers,
        completedAt: new Date().toISOString(),
        completed: false // Mark as incomplete since user left early
      };
      saveSessionData(currentSessionData);
    }
    
    setQuizStarted(false);
    setShowTracker(false);
    setSessionData(null);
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
            <p className="text-gray-600">טען שאלות או התחל עם שאלות שגויות</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              <Button 
                onClick={() => loadQuestionsFromFile('questions.json')}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white"
              >
                טען שאלות
              </Button>
              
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
                התחל עם שאלות שגויות
              </Button>
              
              <Button 
                onClick={() => {
                  updateWrongQuestionsTracker();
                  setShowTracker(true);
                }}
                className="w-full bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white"
              >
                <BookOpen className="ml-2 h-4 w-4" />
                צפה במעקב שאלות
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (showTracker) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 p-4" dir="rtl">
        <div className="max-w-2xl mx-auto">
          <div className="mb-6 flex items-center justify-between">
            <Button 
              onClick={goBackToMenu}
              variant="outline"
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              חזור לתפריט
            </Button>
            <Badge variant="secondary" className="bg-indigo-100 text-indigo-700">
              <BookOpen className="h-4 w-4 ml-2" />
              מעקב שאלות
            </Badge>
          </div>

          <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-xl font-semibold text-gray-800">
                מעקב שאלות שגויות
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Histogram */}
              <div className="grid grid-cols-4 gap-4">
                <div className="text-center p-4 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {Object.values(wrongQuestionsTracker).filter(item => item.lastAttempt === 'correct').length}
                  </div>
                  <div className="text-sm text-green-600">נכונות</div>
                </div>
                <div className="text-center p-4 bg-red-50 rounded-lg">
                  <div className="text-2xl font-bold text-red-600">
                    {Object.values(wrongQuestionsTracker).filter(item => item.lastAttempt === 'wrong').length}
                  </div>
                  <div className="text-sm text-red-600">שגויות</div>
                </div>
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl font-bold text-gray-600">
                    {Object.values(wrongQuestionsTracker).filter(item => item.lastAttempt === null).length}
                  </div>
                  <div className="text-sm text-gray-600">לא הושלמו</div>
                </div>
                <div className="text-center p-4 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {Object.values(wrongQuestionsTracker).length}
                  </div>
                  <div className="text-sm text-blue-600">סה"כ</div>
                </div>
              </div>

              {/* Wrong Questions List */}
              {Object.values(wrongQuestionsTracker).filter(item => item.lastAttempt === 'wrong').length > 0 ? (
                <div>
                  <h3 className="text-lg font-semibold mb-4 text-gray-800">שאלות שגויות:</h3>
                  <div className="space-y-4">
                    {Object.values(wrongQuestionsTracker)
                      .filter(item => item.lastAttempt === 'wrong')
                      .map((item, index) => (
                        <div key={index} className="p-4 border border-red-200 rounded-lg bg-red-50">
                          <div className="flex justify-between items-start mb-2">
                            <p className="font-semibold text-gray-800 flex-1">{item.question.question}</p>
                            <Badge variant="secondary" className="bg-red-100 text-red-700">
                              {item.wrongCount} פעמים
                            </Badge>
                          </div>
                          <div className="space-y-2">
                            {item.question.options.map((option) => {
                              const isCorrectAnswer = option.label === item.question.answer;
                              const isUserAnswer = option.label === item.userAnswer;
                              
                              return (
                                <div 
                                  key={option.label}
                                  className={`p-2 rounded ${
                                    isCorrectAnswer 
                                      ? 'bg-green-100 border border-green-300' 
                                      : isUserAnswer
                                      ? 'bg-red-100 border border-red-300'
                                      : 'bg-white border border-gray-200'
                                  }`}
                                >
                                  <span className={`font-semibold ml-2 ${
                                    isCorrectAnswer ? 'text-green-600' : 
                                    isUserAnswer ? 'text-red-600' : 
                                    'text-indigo-600'
                                  }`}>
                                    {option.label}.
                                  </span>
                                  {option.text}
                                  {isCorrectAnswer && <span className="text-green-600 text-sm mr-2">✓ נכון</span>}
                                  {isUserAnswer && !isCorrectAnswer && <span className="text-red-600 text-sm mr-2">✗ תשובתך</span>}
                                </div>
                              );
                            })}
                          </div>
                          <p className="text-sm text-green-600 mt-2">
                            התשובה הנכונה: {item.question.options.find(opt => opt.label === item.question.answer)?.text}
                          </p>
                          {item.userAnswer && item.userAnswer !== item.question.answer && (
                            <p className="text-sm text-red-600 mt-1">
                              תשובתך הייתה: {item.question.options.find(opt => opt.label === item.userAnswer)?.text}
                            </p>
                          )}
                        </div>
                      ))}
                  </div>
                </div>
              ) : (
                <div className="text-center p-6 bg-green-50 rounded-lg">
                  <CheckCircle className="mx-auto h-12 w-12 text-green-500 mb-3" />
                  <p className="text-green-700 font-semibold">אין שאלות שגויות! כל השאלות נענו נכון.</p>
                </div>
              )}

              <div className="flex gap-3">
                <Button 
                  onClick={() => {
                    // Get latest tracker data directly
                    const sessions = loadSessionData();
                    const tracker: {
                      [questionText: string]: {
                        question: QuizQuestion;
                        wrongCount: number;
                        lastAttempt: 'correct' | 'wrong' | null;
                        userAnswer?: string;
                      }
                    } = {};

                    // Process sessions to get current tracker state
                    sessions.forEach((session: any) => {
                      if (session.wrongQuestions && session.wrongQuestions.length > 0) {
                        session.wrongQuestions.forEach((wrongQuestion: QuizQuestion) => {
                          const questionText = wrongQuestion.question;
                          const userAnswer = session.userAnswers?.[questionText];
                          
                          if (!tracker[questionText]) {
                            tracker[questionText] = {
                              question: wrongQuestion,
                              wrongCount: 0,
                              lastAttempt: null
                            };
                          }
                          tracker[questionText].wrongCount++;
                          tracker[questionText].lastAttempt = 'wrong';
                          if (userAnswer) {
                            tracker[questionText].userAnswer = userAnswer;
                          }
                        });
                      }

                      if (session.correctQuestions && session.correctQuestions.length > 0) {
                        session.correctQuestions.forEach((correctQuestion: QuizQuestion) => {
                          const questionText = correctQuestion.question;
                          if (!tracker[questionText]) {
                            tracker[questionText] = {
                              question: correctQuestion,
                              wrongCount: 0,
                              lastAttempt: null
                            };
                          }
                          tracker[questionText].lastAttempt = 'correct';
                        });
                      }
                    });
                    
                    const wrongQuestionsList = Object.values(tracker)
                      .filter(item => item.lastAttempt === 'wrong')
                      .map(item => item.question);
                    
                    if (wrongQuestionsList.length > 0) {
                      const shuffledQuestions = shuffleArray(wrongQuestionsList);
                      setQuestions(shuffledQuestions);
                      setQuizStarted(true);
                      setShowTracker(false);
                      resetQuiz();
                    } else {
                      alert('אין שאלות שגויות זמינות. כל השאלות נענו נכון!');
                    }
                  }}
                  className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white"
                >
                  <RotateCcw className="ml-2 h-4 w-4" />
                  התחל עם שאלות שגויות
                </Button>
                <Button 
                  onClick={goBackToMenu}
                  variant="outline"
                  className="flex-1"
                >
                  <ArrowRight className="ml-2 h-4 w-4" />
                  חזור לתפריט
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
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
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 p-4" dir="rtl">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <Button 
              onClick={goBackToMenu}
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              חזור
            </Button>
            <div className="flex items-center gap-4">
              <Badge variant="secondary" className="text-sm bg-indigo-100 text-indigo-700">
                {isRetryMode ? 'חזרה על שגיאות' : 'סיבוב ראשון'}
              </Badge>
              <span className="text-sm text-indigo-600">
                שאלה {currentQuestionIndex + 1} מתוך {questions.length}
              </span>
            </div>
          </div>
          <Progress value={progress} className="h-2 bg-indigo-100" />
        </div>

        <Card className="shadow-xl border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-xl font-semibold text-gray-800 leading-relaxed">
              {currentQuestion.question}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {showResult ? (
              <div className="space-y-3">
                {currentQuestion.options.map((option) => {
                  const isCorrectAnswer = option.label === currentQuestion.answer;
                  const isSelectedAnswer = option.label === selectedAnswer;
                  const isCorrect = selectedAnswer === currentQuestion.answer;
                  
                  let buttonClass = 'w-full p-4 text-right rounded-lg border-2 transition-all duration-200 ';
                  
                  if (isCorrectAnswer) {
                    // Correct answer is always green
                    buttonClass += 'border-green-500 bg-green-50 shadow-md';
                  } else if (isSelectedAnswer && !isCorrect) {
                    // Wrong selected answer is red
                    buttonClass += 'border-red-500 bg-red-50 shadow-md';
                  } else {
                    // Other options remain neutral
                    buttonClass += 'border-gray-200 bg-white opacity-60';
                  }
                  
                  return (
                    <div key={option.label} className={buttonClass}>
                      <div className="flex items-center justify-between">
                        <span className={`text-sm font-semibold rounded-full w-8 h-8 flex items-center justify-center ${
                          isCorrectAnswer ? 'bg-green-500 text-white' : 
                          isSelectedAnswer && !isCorrect ? 'bg-red-500 text-white' : 
                          'bg-gray-100'
                        }`}>
                          {option.label}
                        </span>
                        <span className="text-lg text-right flex-1 mr-3">{option.text}</span>
                      </div>
                    </div>
                  );
                })}
                
                <div className="text-center mt-6">
                  <Button
                    onClick={() => {
                      if (currentQuestionIndex < questions.length - 1) {
                        // Move to next question
                        setCurrentQuestionIndex(prev => prev + 1);
                        setSelectedAnswer('');
                        setShowResult(false);
                      } else {
                        // Quiz completed - save session and show tracker
                        const finalCorrectAnswers = correctAnswers + (selectedAnswer === currentQuestion.answer ? 1 : 0);
                        const finalWrongQuestions = selectedAnswer === currentQuestion.answer ? wrongQuestions : [...wrongQuestions, currentQuestion];
                        const finalCorrectQuestions = selectedAnswer === currentQuestion.answer ? [...correctQuestions, currentQuestion] : correctQuestions;
                        
                        const sessionData = {
                          totalQuestions: questions.length,
                          correctAnswers: finalCorrectAnswers,
                          wrongQuestions: finalWrongQuestions,
                          correctQuestions: finalCorrectQuestions,
                          userAnswers: userAnswers,
                          completedAt: new Date().toISOString(),
                          completed: true
                        };
                        
                        // Save session data
                        saveSessionData(sessionData);
                        
                        // Update tracker and show it immediately
                        updateWrongQuestionsTracker();
                        
                        console.log('Quiz completed, showing tracker...');
                        
                        // Use a small delay to ensure state updates are processed
                        requestAnimationFrame(() => {
                          console.log('Setting tracker state...');
                          setSessionData(sessionData);
                          setShowTracker(true);
                          setQuizStarted(false);
                        });
                      }
                    }}
                    className="w-full bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white"
                  >
                    {currentQuestionIndex < questions.length - 1 ? 'השאלה הבאה' : 'סיים חידון'}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                {currentQuestion.options.map((option) => (
                  <button
                    key={option.label}
                    onClick={() => handleAnswerSelect(option.label)}
                    className={`w-full p-4 text-right rounded-lg border-2 transition-all duration-200 ${
                      selectedAnswer === option.label
                        ? 'border-indigo-500 bg-indigo-50 shadow-md'
                        : 'border-gray-200 bg-white hover:border-indigo-300 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold bg-indigo-100 text-indigo-700 rounded-full w-8 h-8 flex items-center justify-center">
                        {option.label}
                      </span>
                      <span className="text-lg text-right flex-1 mr-3">{option.text}</span>
                    </div>
                  </button>
                ))}
                
                <Button
                  onClick={handleSubmitAnswer}
                  disabled={!selectedAnswer}
                  className="w-full mt-6 bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white disabled:opacity-50"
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
