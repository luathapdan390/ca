
import React from 'react';
import { Question, UserAnswer, QuizStatus } from '../types';
import { DIAGRAM_IMAGE_URL } from '../constants';

interface QuizUIProps {
  matchingQuestions: Question[];
  choiceQuestions: Question[];
  userAnswers: UserAnswer[];
  onAnswerChange: (id: number, answer: string) => void;
  onSubmit: () => void;
  status: QuizStatus;
}

const QuizUI: React.FC<QuizUIProps> = ({
  matchingQuestions,
  choiceQuestions,
  userAnswers,
  onAnswerChange,
  onSubmit,
  status
}) => {
  const getAnswer = (id: number) => userAnswers.find(ua => ua.questionId === id);

  return (
    <div className="space-y-12 pb-20">
      {/* Matching Section */}
      <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold text-indigo-900 mb-4">Questions 11-15: Castle Layout</h2>
        <p className="text-gray-600 mb-6 italic">Match the buildings with the correct letters (A-G) in the diagram.</p>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          <div className="rounded-lg overflow-hidden border border-gray-200">
            <img src={DIAGRAM_IMAGE_URL} alt="Castle Diagram" className="w-full h-auto object-contain" />
          </div>
          
          <div className="space-y-4">
            {matchingQuestions.map((q) => {
              const ua = getAnswer(q.id);
              return (
                <div key={q.id} className="flex items-center gap-4 p-3 rounded-lg bg-gray-50 border border-gray-100 hover:bg-white transition-colors">
                  <span className="font-bold text-indigo-600 w-8">{q.id}.</span>
                  <span className="flex-1 font-medium">{q.text}</span>
                  <select
                    className={`p-2 border rounded-md min-w-[100px] outline-none transition-all ${
                      status === QuizStatus.SUBMITTED
                        ? ua?.isCorrect ? 'border-green-500 bg-green-50 text-green-700' : 'border-red-500 bg-red-50 text-red-700'
                        : 'border-gray-300 focus:ring-2 focus:ring-indigo-500'
                    }`}
                    value={ua?.answer || ''}
                    onChange={(e) => onAnswerChange(q.id, e.target.value)}
                    disabled={status === QuizStatus.SUBMITTED}
                  >
                    <option value="">Select</option>
                    {['A', 'B', 'C', 'D', 'E', 'F', 'G'].map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                  {status === QuizStatus.SUBMITTED && (
                    <span className={`text-xl font-bold ${ua?.isCorrect ? 'text-green-600' : 'text-red-600'}`}>
                      {ua?.isCorrect ? '✓' : '✗'}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Multiple Choice Section */}
      <section className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold text-indigo-900 mb-4">Questions 16-20: Multiple Choice</h2>
        <p className="text-gray-600 mb-8 italic">Choose the correct letter, A, B or C.</p>
        
        <div className="space-y-8">
          {choiceQuestions.map((q) => {
            const ua = getAnswer(q.id);
            return (
              <div key={q.id} className="space-y-4">
                <div className="flex items-start gap-4">
                  <span className="font-bold text-indigo-600 pt-1">{q.id}.</span>
                  <div className="flex-1">
                    <p className="font-semibold text-lg mb-4">{q.text}</p>
                    <div className="grid grid-cols-1 gap-3">
                      {q.options?.map((option, idx) => {
                        const letter = String.fromCharCode(65 + idx);
                        const isSelected = ua?.answer === letter;
                        return (
                          <button
                            key={letter}
                            onClick={() => onAnswerChange(q.id, letter)}
                            disabled={status === QuizStatus.SUBMITTED}
                            className={`text-left p-4 rounded-lg border transition-all flex items-center gap-3 ${
                              isSelected
                                ? status === QuizStatus.SUBMITTED
                                  ? ua?.isCorrect ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50'
                                  : 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200'
                                : 'border-gray-200 hover:border-indigo-300 bg-white'
                            }`}
                          >
                            <span className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm border ${
                               isSelected ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-gray-100 text-gray-500 border-gray-200'
                            }`}>
                              {letter}
                            </span>
                            <span className={isSelected ? 'font-medium' : ''}>{option}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  {status === QuizStatus.SUBMITTED && (
                    <span className={`text-2xl font-bold mt-1 ${ua?.isCorrect ? 'text-green-600' : 'text-red-600'}`}>
                      {ua?.isCorrect ? '✓' : '✗'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Submit Button */}
      {status !== QuizStatus.SUBMITTED && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-lg z-10 flex justify-center">
          <button
            onClick={onSubmit}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-12 rounded-full transition-all shadow-md active:scale-95 flex items-center gap-2"
          >
            Submit Answers
          </button>
        </div>
      )}
    </div>
  );
};

export default QuizUI;
