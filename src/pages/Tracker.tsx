import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle, RotateCcw } from 'lucide-react';
import { QuizQuestion, WrongQuestionTracker, SessionData } from '@/types/quiz';

const Tracker = () => {
  const navigate = useNavigate();
  const [wrongQuestionsTracker, setWrongQuestionsTracker] = useState<WrongQuestionTracker>({});
  const [allAvailableQuestions, setAllAvailableQuestions] = useState<QuizQuestion[]>([]);
  const [stats, setStats] = useState({
    correct: 0,
    wrong: 0,
    yetToAnswer: 0,
    total: 0
  });

  const shuffleArray = <T,>(array: T[]): T[] => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const loadSessionData = () => {
    const data = localStorage.getItem('quizSessions');
    return data ? JSON.parse(data) : [];
  };

  const loadAllQuestions = async () => {
    try {
      const response = await fetch('/data/questions.json');
      if (!response.ok) {
        throw new Error('Failed to load questions');
      }
      const jsonData = await response.json();
      
      let questionsArray = jsonData;
      if (jsonData.questions && Array.isArray(jsonData.questions)) {
        questionsArray = jsonData.questions;
      }
      
      if (Array.isArray(questionsArray) && questionsArray.length > 0) {
        const validQuestions = questionsArray
          .filter(item => 
            item && 
            typeof item.question === 'string' && 
            Array.isArray(item.options) && 
            item.options.length >= 2 && 
            item.options.every(option => 
              typeof option === 'string' && 
              option.trim().length > 0
            ) &&
            item.correct_answer && 
            typeof item.correct_answer === 'string'
          )
          .map(item => ({
            question: item.question,
            options: item.options.map((text, index) => ({
              label: ['א', 'ב', 'ג', 'ד'][index],
              text: text
            })),
            answer: item.correct_answer
          }));
        
        setAllAvailableQuestions(validQuestions);
        return validQuestions;
      }
    } catch (error) {
      console.error('Error loading questions:', error);
    }
    return [];
  };

  const buildTrackerFromSessions = (): WrongQuestionTracker => {
    const sessions = loadSessionData();
    console.log('All sessions:', sessions);
    const tracker: WrongQuestionTracker = {};

    // Process sessions chronologically (oldest first)
    sessions.forEach((session: SessionData, sessionIndex: number) => {
      console.log(`Processing session ${sessionIndex}:`, {
        correctQuestions: session.correctQuestions?.length || 0,
        wrongQuestions: session.wrongQuestions?.length || 0,
        completed: session.completed
      });
      
      // Process wrong questions first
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

      // Process correct questions (this will override wrong attempts)
      if (session.correctQuestions && session.correctQuestions.length > 0) {
        session.correctQuestions.forEach((correctQuestion: QuizQuestion) => {
          const questionText = correctQuestion.question;
          const userAnswer = session.userAnswers?.[questionText];
          
          if (!tracker[questionText]) {
            tracker[questionText] = {
              question: correctQuestion,
              wrongCount: 0,
              lastAttempt: null
            };
          }
          // If this question was previously wrong, keep the wrong count but update last attempt
          tracker[questionText].lastAttempt = 'correct';
          if (userAnswer) {
            tracker[questionText].userAnswer = userAnswer;
          }
        });
      }
    });

    console.log('Final tracker:', tracker);
    return tracker;
  };

  const calculateStats = (tracker: WrongQuestionTracker, allQuestions: QuizQuestion[]) => {
    const attemptedQuestions = new Set(Object.keys(tracker));
    const correctCount = Object.values(tracker).filter(item => item.lastAttempt === 'correct').length;
    const wrongCount = Object.values(tracker).filter(item => item.lastAttempt === 'wrong').length;
    const yetToAnswerCount = allQuestions.length - attemptedQuestions.size;
    
    setStats({
      correct: correctCount,
      wrong: wrongCount,
      yetToAnswer: yetToAnswerCount,
      total: allQuestions.length
    });
  };

  const handleStartWrongQuestions = () => {
    const tracker = buildTrackerFromSessions();
    const wrongQuestionsList = Object.values(tracker)
      .filter(item => item.lastAttempt === 'wrong')
      .map(item => item.question);
    
    console.log('Wrong questions found:', wrongQuestionsList.length);
    
    if (wrongQuestionsList.length > 0) {
      // Store the questions in localStorage for the quiz to pick up
      localStorage.setItem('wrongQuestionsForQuiz', JSON.stringify(wrongQuestionsList));
      console.log('Stored wrong questions in localStorage, navigating to quiz...');
      navigate('/');
    } else {
      alert('אין שאלות שגויות זמינות. כל השאלות נענו נכון!');
    }
  };

  const goBackToMenu = () => {
    navigate('/');
  };

  useEffect(() => {
    const loadData = async () => {
      const allQuestions = await loadAllQuestions();
      const tracker = buildTrackerFromSessions();
      setWrongQuestionsTracker(tracker);
      calculateStats(tracker, allQuestions);
    };
    
    loadData();
  }, []);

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
                  {stats.correct}
                </div>
                <div className="text-sm text-green-600">נכונות</div>
              </div>
              <div className="text-center p-4 bg-red-50 rounded-lg">
                <div className="text-2xl font-bold text-red-600">
                  {stats.wrong}
                </div>
                <div className="text-sm text-red-600">שגויות</div>
              </div>
              <div className="text-center p-4 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-gray-600">
                  {stats.yetToAnswer}
                </div>
                <div className="text-sm text-gray-600">לא הושלמו</div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {stats.total}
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
                onClick={handleStartWrongQuestions}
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
        
        {/* Footer with copyright */}
        <div className="mt-8 text-center text-sm text-gray-500">
          <p>© 2024 Rami Daood. All rights reserved.</p>
          <p className="mt-1">Shepsi - חידון לחלום זקנה</p>
        </div>
      </div>
    </div>
  );
};

export default Tracker; 