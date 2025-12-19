
export interface Question {
  id: number;
  text: string;
  options?: string[];
  correctAnswer: string;
}

export interface UserAnswer {
  questionId: number;
  answer: string;
  isCorrect?: boolean;
}

export enum QuizStatus {
  IDLE = 'IDLE',
  PLAYING = 'PLAYING',
  SUBMITTED = 'SUBMITTED'
}
