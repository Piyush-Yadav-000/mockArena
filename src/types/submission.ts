export type SubmissionStatus = 
  | 'PENDING'
  | 'JUDGING' 
  | 'ACCEPTED'
  | 'WRONG_ANSWER'
  | 'TIME_LIMIT_EXCEEDED'
  | 'MEMORY_LIMIT_EXCEEDED'
  | 'RUNTIME_ERROR'
  | 'COMPILATION_ERROR'
  | 'PRESENTATION_ERROR'
  | 'SYSTEM_ERROR';

export interface Submission {
  id: number;
  problemId: number;
  problemTitle: string;
  userId: number;
  languageId: number;
  language: string;
  sourceCode: string;
  status: SubmissionStatus;
  runtimeMs?: number;
  memoryKb?: number;
  testCasesPassed?: number;
  testCasesTotal?: number;
  score?: number;
  stdout?: string;
  stderr?: string;
  compileOutput?: string;
  createdAt: string;
  updatedAt: string;
  contestId?: number;
}

export interface SubmissionRequest {
  problemId: number;
  languageId: number;
  sourceCode: string;
}

export interface CodeRunRequest {
  languageId: number;
  sourceCode: string;
  input?: string;
}

export interface CodeRunResponse {
  status: string;
  stdout?: string;
  stderr?: string;
  compileOutput?: string;
  runtimeMs?: number;
  memoryKb?: number;
  message?: string;
}
