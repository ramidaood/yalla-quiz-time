import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle, RotateCcw } from 'lucide-react';

interface SuccessScreenProps {
  onRestart: () => void;
}

const SuccessScreen: React.FC<SuccessScreenProps> = ({ onRestart }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center p-4" dir="rtl">
      <Card className="w-full max-w-md mx-auto shadow-lg">
        <CardContent className="text-center p-8">
          <CheckCircle className="mx-auto h-16 w-16 text-green-500 mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">כל הכבוד! 🎉</h2>
          <p className="text-gray-600 mb-6">ענית נכון על כל השאלות!</p>
          <Button 
            onClick={onRestart}
            className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white"
          >
            <RotateCcw className="ml-2 h-4 w-4" />
            התחל מחדש
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default SuccessScreen; 