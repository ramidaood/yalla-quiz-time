import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { BookOpen, Trash2 } from 'lucide-react';

interface MainMenuProps {
  onLoadQuestions: () => void;
  onLoadWrongQuestions: () => void;
}

const MainMenu: React.FC<MainMenuProps> = ({
  onLoadQuestions,
  onLoadWrongQuestions
}) => {
  const navigate = useNavigate();

  const handleClearData = () => {
    if (window.confirm('האם אתה בטוח שברצונך למחוק את כל הנתונים? פעולה זו לא ניתנת לביטול.')) {
      localStorage.removeItem('quizSessions');
      localStorage.removeItem('wrongQuestionsForQuiz');
      alert('כל הנתונים נמחקו בהצלחה!');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 flex flex-col items-center justify-center p-4" dir="rtl">
      <Card className="w-full max-w-md mx-auto shadow-lg">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-gray-800 mb-2">
            Shepsi - לחלום זקנה
          </CardTitle>
          <p className="text-gray-600">טען שאלות או התחל עם שאלות שגויות</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <Button 
              onClick={onLoadQuestions}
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
              onClick={onLoadWrongQuestions}
              className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white"
            >
              התחל עם שאלות שגויות
            </Button>
            
            <Button 
              onClick={() => navigate('/tracker')}
              className="w-full bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white"
            >
              <BookOpen className="ml-2 h-4 w-4" />
              צפה במעקב שאלות
            </Button>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">ניהול נתונים</span>
              </div>
            </div>

            <Button 
              onClick={handleClearData}
              variant="outline"
              className="w-full border-red-300 text-red-600 hover:bg-red-50 hover:text-red-700"
            >
              <Trash2 className="ml-2 h-4 w-4" />
              נקה את כל הנתונים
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
  );
};

export default MainMenu; 