# Shepsi - לחלום זקנה

## About

**Shepsi** is an interactive Hebrew quiz application focused on the course "לחלום זקנה" (To Dream Old Age). The application provides a comprehensive learning experience with RTL (Right-to-Left) support for Hebrew text.

## Features

- **Interactive Quiz System**: Dynamic question loading with immediate feedback
- **Progress Tracking**: Real-time progress monitoring with localStorage persistence
- **Wrong Questions Focus**: Dedicated practice mode for questions answered incorrectly
- **RTL Support**: Full Hebrew language support with proper text direction
- **Responsive Design**: Optimized for desktop and mobile devices
- **Session Management**: Automatic progress saving and session tracking

## Technology Stack

- **Frontend**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS with shadcn/ui components
- **Routing**: React Router DOM
- **State Management**: React Hooks with localStorage persistence

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd shepsi
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:8081`

## Project Structure

```
shepsi/
├── src/
│   ├── components/     # React components
│   ├── pages/         # Page components
│   ├── types/         # TypeScript type definitions
│   └── lib/           # Utility functions
├── data/              # Question data files
├── public/            # Static assets
└── index.html         # Main HTML file
```

## Usage

1. **Start a Quiz**: Click "טען שאלות" to begin a new quiz session
2. **Answer Questions**: Select your answer and click "Submit Answer"
3. **Review Progress**: Use "צפה במעקב שאלות" to view your progress
4. **Practice Wrong Questions**: Click "התחל עם שאלות שגויות" to focus on incorrect answers
5. **Clear Data**: Use "נקה את כל הנתונים" for a fresh start

## Data Management

- All progress is automatically saved to localStorage
- Session data includes correct/wrong answers and user responses
- Wrong questions are tracked for focused practice
- Data can be cleared for a fresh start

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Adding Questions

Questions are stored in JSON format in the `data/` directory. Each question should follow this structure:

```json
{
  "question": "שאלה בעברית",
  "options": ["תשובה א", "תשובה ב", "תשובה ג", "תשובה ד"],
  "correct_answer": "א"
}
```

## Copyright

© 2024 **Rami Daood**. All rights reserved.

This project is licensed under the MIT License.

## License

MIT License - see LICENSE file for details.

---

**Shepsi** - Empowering learning through interactive Hebrew quizzes.
