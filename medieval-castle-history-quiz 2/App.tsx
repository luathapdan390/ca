
import React, { useState, useEffect, useCallback } from 'react';
import { 
  TRANSCRIPT, 
  QUESTIONS_11_15, 
  QUESTIONS_16_20 
} from './constants';
import { UserAnswer, QuizStatus } from './types';
import { playTranscript } from './services/geminiTTS';
import QuizUI from './components/QuizUI';

const App: React.FC = () => {
  const [status, setStatus] = useState<QuizStatus>(QuizStatus.IDLE);
  const [userAnswers, setUserAnswers] = useState<UserAnswer[]>([]);
  const [score, setScore] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [showScript, setShowScript] = useState<boolean>(false);

  // Initialize empty answers
  useEffect(() => {
    const allQuestions = [...QUESTIONS_11_15, ...QUESTIONS_16_20];
    const initialAnswers = allQuestions.map(q => ({
      questionId: q.id,
      answer: ''
    }));
    setUserAnswers(initialAnswers);
  }, []);

  const handleAnswerChange = (id: number, answer: string) => {
    if (status === QuizStatus.SUBMITTED) return;
    setUserAnswers(prev => 
      prev.map(ua => ua.questionId === id ? { ...ua, answer } : ua)
    );
  };

  const handlePlayAudio = async () => {
    if (isPlaying) return;
    await playTranscript(
      TRANSCRIPT,
      () => setIsPlaying(true),
      () => setIsPlaying(false)
    );
  };

  const calculateScore = () => {
    const allQuestions = [...QUESTIONS_11_15, ...QUESTIONS_16_20];
    let correctCount = 0;
    
    const updatedAnswers = userAnswers.map(ua => {
      const q = allQuestions.find(q => q.id === ua.questionId);
      const isCorrect = q?.correctAnswer === ua.answer;
      if (isCorrect) correctCount++;
      return { ...ua, isCorrect };
    });

    setUserAnswers(updatedAnswers);
    const finalScore = (10 * correctCount) / allQuestions.length;
    setScore(Number(finalScore.toFixed(1)));
    setStatus(QuizStatus.SUBMITTED);
  };

  const handleReset = () => {
    const allQuestions = [...QUESTIONS_11_15, ...QUESTIONS_16_20];
    setUserAnswers(allQuestions.map(q => ({ questionId: q.id, answer: '' })));
    setScore(null);
    setStatus(QuizStatus.IDLE);
    setShowScript(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-12">
      {/* Header */}
      <header className="bg-indigo-900 text-white shadow-md sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-700 rounded-lg">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <h1 className="text-xl font-bold tracking-tight">Medieval Castle Quiz</h1>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <button
              onClick={() => setShowScript(true)}
              className="flex items-center gap-2 py-2 px-4 rounded-full font-medium bg-indigo-800 hover:bg-indigo-700 text-indigo-100 transition-all border border-indigo-700"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span className="hidden sm:inline">Xem Script</span>
              <span className="sm:hidden">Script</span>
            </button>

            <button
              onClick={handlePlayAudio}
              disabled={isPlaying}
              className={`flex items-center gap-2 py-2 px-5 rounded-full font-medium transition-all ${
                isPlaying 
                  ? 'bg-indigo-700/50 cursor-not-allowed text-indigo-200' 
                  : 'bg-white text-indigo-900 hover:bg-indigo-100 shadow-md active:scale-95'
              }`}
            >
              {isPlaying ? (
                <>
                  <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                  Listening...
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                  </svg>
                  Listen
                </>
              )}
            </button>
            
            {status === QuizStatus.SUBMITTED && (
              <button
                onClick={handleReset}
                className="text-indigo-200 hover:text-white underline underline-offset-4 text-sm font-medium ml-2"
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Score Display */}
        {status === QuizStatus.SUBMITTED && score !== null && (
          <div className="mb-8 p-6 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl text-white shadow-xl animate-in fade-in slide-in-from-top-4 duration-500">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <h3 className="text-lg font-medium text-indigo-100 uppercase tracking-wider">Quiz Completed</h3>
                <p className="text-4xl font-black mt-1">Your Score: {score}/10</p>
                <p className="text-indigo-100 mt-2">
                  {score >= 8 ? "Excellent understanding of medieval architecture!" : 
                   score >= 5 ? "Good effort! Review the transcript for missing details." : 
                   "Keep practicing your listening skills."}
                </p>
              </div>
              <div className="flex-shrink-0 bg-white/10 p-4 rounded-full border border-white/20">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                 </svg>
              </div>
            </div>
          </div>
        )}

        <QuizUI
          matchingQuestions={QUESTIONS_11_15}
          choiceQuestions={QUESTIONS_16_20}
          userAnswers={userAnswers}
          onAnswerChange={handleAnswerChange}
          onSubmit={calculateScore}
          status={status}
        />
      </main>

      {/* Transcript Modal */}
      {showScript && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50">
              <h2 className="text-xl font-bold text-gray-900">Transcript - Medieval Castles</h2>
              <button 
                onClick={() => setShowScript(false)}
                className="p-2 hover:bg-gray-200 rounded-full transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l18 18" />
                </svg>
              </button>
            </div>
            <div className="p-8 overflow-y-auto bg-white">
              <div className="prose prose-indigo max-w-none text-gray-700 leading-relaxed space-y-4">
                {TRANSCRIPT.split('\n').map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>
            </div>
            <div className="p-4 border-t border-gray-100 flex justify-end bg-gray-50">
              <button
                onClick={() => setShowScript(false)}
                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg shadow-sm transition-all active:scale-95"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Intro info if Idle */}
      {status === QuizStatus.IDLE && (
        <div className="fixed inset-0 bg-indigo-900/40 backdrop-blur-sm z-30 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 text-center animate-in zoom-in-95 duration-300">
            <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">History Listening Task</h2>
            <p className="text-gray-600 mb-8">
              Click the button below to listen to the history teacher. You have 10 questions to answer based on the lecture.
            </p>
            <button
              onClick={() => {
                setStatus(QuizStatus.PLAYING);
                handlePlayAudio();
              }}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-xl transition-all shadow-lg active:scale-95"
            >
              Start Listening & Quiz
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
