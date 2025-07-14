import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import MainMenu from './MainMenu';
import Quiz from './Quiz';
import SuccessScreen from './SuccessScreen';
import { QuizQuestion, SessionData } from '@/types/quiz';

const QuizAppNew = () => {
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
  const [sessionData, setSessionData] = useState<SessionData | null>(null);
  const navigate = useNavigate();

  const shuffleArray = <T,>(array: T[]): T[] => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const loadSampleQuestions = () => {
    // Check if there are wrong questions stored from tracker
    const wrongQuestionsData = localStorage.getItem('wrongQuestionsForQuiz');
    if (wrongQuestionsData) {
      try {
        const wrongQuestionsList = JSON.parse(wrongQuestionsData) as QuizQuestion[];
        if (wrongQuestionsList.length > 0) {
          const shuffledQuestions = shuffleArray(wrongQuestionsList);
          setQuestions(shuffledQuestions);
          setQuizStarted(true);
          resetQuiz();
          localStorage.removeItem('wrongQuestionsForQuiz'); // Clear after use
          return;
        }
      } catch (error) {
        console.error('Error parsing wrong questions:', error);
        localStorage.removeItem('wrongQuestionsForQuiz'); // Clear invalid data
      }
    }
    
    // If no wrong questions in localStorage, check if there are any wrong questions in sessions
    const sessions = localStorage.getItem('quizSessions');
    if (sessions) {
      try {
        const sessionsData = JSON.parse(sessions);
        const allWrongQuestions = new Set<QuizQuestion>();
        
        sessionsData.forEach((session: SessionData) => {
          if (session.wrongQuestions && session.wrongQuestions.length > 0) {
            session.wrongQuestions.forEach((question: QuizQuestion) => {
              allWrongQuestions.add(question);
            });
          }
        });
        
        if (allWrongQuestions.size > 0) {
          const wrongQuestionsArray = Array.from(allWrongQuestions);
          const shuffledQuestions = shuffleArray(wrongQuestionsArray);
          setQuestions(shuffledQuestions);
          setQuizStarted(true);
          resetQuiz();
          return;
        }
      } catch (error) {
        console.error('Error processing sessions:', error);
      }
    }
    
    alert('אין שאלות שגויות זמינות. התחל חידון רגיל כדי לצבור שאלות שגויות.');
  };

  const loadQuestionsFromFile = async (filename: string) => {
    try {
      const response = await fetch(`/${filename}`);
      if (!response.ok) {
        throw new Error(`Failed to load ${filename}`);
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
        
        if (validQuestions.length > 0) {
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
    
    setUserAnswers(prev => ({
      ...prev,
      [currentQuestion.question]: selectedAnswer
    }));
    
    if (isCorrect) {
      setCorrectAnswers(prev => prev + 1);
      if (!correctQuestions.some(q => q.question === currentQuestion.question)) {
        setCorrectQuestions(prev => [...prev, currentQuestion]);
      }
    } else {
      if (!wrongQuestions.some(q => q.question === currentQuestion.question)) {
        setWrongQuestions(prev => [...prev, currentQuestion]);
      }
    }

    setShowResult(true);
    
    // Save session data immediately after showing the result
    const sessionData: SessionData = {
      totalQuestions: questions.length,
      correctAnswers: isCorrect ? correctAnswers + 1 : correctAnswers,
      wrongQuestions: isCorrect ? wrongQuestions : [...wrongQuestions, currentQuestion],
      correctQuestions: isCorrect ? [...correctQuestions, currentQuestion] : correctQuestions,
      userAnswers: {
        ...userAnswers,
        [currentQuestion.question]: selectedAnswer
      },
      completedAt: new Date().toISOString(),
      completed: currentQuestionIndex === questions.length - 1 // true if this is the last question
    };
    
    saveSessionData(sessionData);
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswer('');
      setShowResult(false);
    } else {
      // Navigate to tracker page after quiz completion
      navigate('/tracker');
    }
  };

  const saveSessionData = (data: SessionData) => {
    const existingData = localStorage.getItem('quizSessions');
    const sessions = existingData ? JSON.parse(existingData) : [];
    sessions.push(data);
    localStorage.setItem('quizSessions', JSON.stringify(sessions));
  };

  const goBackToMenu = () => {
    if (quizStarted && questions.length > 0 && currentQuestionIndex > 0) {
      // Save current progress including correct questions
      const currentSessionData: SessionData = {
        totalQuestions: questions.length,
        correctAnswers: correctAnswers,
        wrongQuestions: wrongQuestions,
        correctQuestions: correctQuestions, // Save the correct questions
        userAnswers: userAnswers,
        completedAt: new Date().toISOString(),
        completed: false
      };
      saveSessionData(currentSessionData);
    }
    
    setQuizStarted(false);
    setSessionData(null);
    resetQuiz();
  };

  const restartQuiz = () => {
    const shuffledQuestions = shuffleArray(questions);
    setQuestions(shuffledQuestions);
    resetQuiz();
  };

  // Check for wrong questions on component mount
  useEffect(() => {
    const wrongQuestionsData = localStorage.getItem('wrongQuestionsForQuiz');
    if (wrongQuestionsData && !quizStarted) {
      try {
        const wrongQuestionsList = JSON.parse(wrongQuestionsData) as QuizQuestion[];
        if (wrongQuestionsList.length > 0) {
          const shuffledQuestions = shuffleArray(wrongQuestionsList);
          setQuestions(shuffledQuestions);
          setQuizStarted(true);
          resetQuiz();
          localStorage.removeItem('wrongQuestionsForQuiz'); // Clear after use
        }
      } catch (error) {
        console.error('Error loading wrong questions:', error);
        localStorage.removeItem('wrongQuestionsForQuiz'); // Clear invalid data
      }
    }
  }, []);

  if (!quizStarted) {
    return (
      <MainMenu
        onLoadQuestions={() => loadQuestionsFromFile('questions.json')}
        onLoadWrongQuestions={loadSampleQuestions}
      />
    );
  }

  if (allQuestionsCorrect) {
    return <SuccessScreen onRestart={restartQuiz} />;
  }

  return (
    <Quiz
      questions={questions}
      currentQuestionIndex={currentQuestionIndex}
      selectedAnswer={selectedAnswer}
      showResult={showResult}
      correctAnswers={correctAnswers}
      isRetryMode={isRetryMode}
      onGoBack={goBackToMenu}
      onAnswerSelect={handleAnswerSelect}
      onSubmitAnswer={handleSubmitAnswer}
      onNextQuestion={handleNextQuestion}
    />
  );
};

export default QuizAppNew; 