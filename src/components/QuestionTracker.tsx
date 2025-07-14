import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle, RotateCcw } from 'lucide-react';
import { WrongQuestionTracker } from '@/types/quiz';

interface QuestionTrackerProps {
  wrongQuestionsTracker: WrongQuestionTracker;
  onGoBack: () => void;
  onStartWrongQuestions: () => void;
  shuffleArray: <T,>(array: T[]) => T[];
}

const QuestionTracker: React.FC<QuestionTrackerProps> = ({
  wrongQuestionsTracker,
  onGoBack,
  onStartWrongQuestions,
  shuffleArray
}) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 p-4" dir="rtl">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <Button 
            onClick={onGoBack}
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
                onClick={onStartWrongQuestions}
                className="flex-1 bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white"
              >
                <RotateCcw className="ml-2 h-4 w-4" />
                התחל עם שאלות שגויות
              </Button>
              <Button 
                onClick={onGoBack}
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
};

export default QuestionTracker; 