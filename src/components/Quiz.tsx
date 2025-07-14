import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft } from 'lucide-react';
import { QuizQuestion } from '@/types/quiz';

interface QuizProps {
  questions: QuizQuestion[];
  currentQuestionIndex: number;
  selectedAnswer: string;
  showResult: boolean;
  correctAnswers: number;
  isRetryMode: boolean;
  onGoBack: () => void;
  onAnswerSelect: (answer: string) => void;
  onSubmitAnswer: () => void;
  onNextQuestion: () => void;
}

const Quiz: React.FC<QuizProps> = ({
  questions,
  currentQuestionIndex,
  selectedAnswer,
  showResult,
  correctAnswers,
  isRetryMode,
  onGoBack,
  onAnswerSelect,
  onSubmitAnswer,
  onNextQuestion
}) => {
  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 p-4" dir="rtl">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <Button 
              onClick={onGoBack}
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
                    onClick={onNextQuestion}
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
                    onClick={() => onAnswerSelect(option.label)}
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
                  onClick={onSubmitAnswer}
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

export default Quiz; 