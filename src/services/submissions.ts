import { api } from './api';
import type { 
  Submission, 
  SubmissionRequest, 
  CodeRunRequest, 
  CodeRunResponse 
} from '@/types/submission';

// ✅ ENHANCED TYPES
export interface TestCaseResult {
  caseNumber: number;
  input: string;
  expectedOutput: string;
  actualOutput: string;
  passed: boolean;
  visible: boolean;
  errorMessage?: string;
  status: string;
  runtimeMs?: number;
  memoryKb?: number;
}

export interface LeetCodeSubmissionResponse {
  id: number;
  status: string;
  message: string;
  submissionSaved: boolean;
  passedTestCases: number;
  totalTestCases: number;
  problemId: number;
  problemTitle: string;
  language: string;
  sourceCode: string;
  createdAt: string;
  runtimeMs?: number;
  memoryKb?: number;
  compileOutput?: string;
  stderr?: string;
  testResults?: TestCaseResult[];
  failedHiddenTestCase?: TestCaseResult;
}

export const submissionService = {
  // ✅ EXISTING WORKING METHODS - Keep as they are
  
  submitCode: async (data: SubmissionRequest): Promise<Submission> => {
    const response = await api.post('/submissions', data);
    return response.data;
  },

  runCode: async (data: CodeRunRequest): Promise<CodeRunResponse> => {
    const response = await api.post('/submissions/run', data);
    return response.data;
  },

  getSubmission: async (id: number): Promise<Submission> => {
    const response = await api.get(`/submissions/${id}`);
    return response.data;
  },

  getMySubmissions: async (page = 0, size = 10) => {
    const response = await api.get(`/submissions/my?page=${page}&size=${size}`);
    return response.data;
  },

  getRecentSubmissions: async (page = 0, size = 10) => {
    const response = await api.get(`/submissions/recent?page=${page}&size=${size}`);
    return response.data;
  },

  getSubmissionStats: async () => {
    const response = await api.get('/submissions/stats');
    return response.data;
  },

  // 🚀 FIXED LEETCODE-STYLE SUBMISSION METHOD
  submitSolutionLeetCodeStyle: async (data: {
    problemId: number;
    languageId: number;
    userCode: string;
  }): Promise<LeetCodeSubmissionResponse> => {
    console.log('🚀 Submitting LeetCode-style solution with hidden tests:', data);
    
    try {
      const response = await api.post('/submissions/submit-leetcode-style', data);
      console.log('✅ LeetCode submission response:', response.data);
      
      // ✅ FIXED: Handle different response formats from backend
      const result = response.data;
      
      // Extract the submission data correctly
      let submissionData: LeetCodeSubmissionResponse;
      
      if (result.submission && typeof result.submission === 'object') {
        // Backend returns nested submission object
        submissionData = {
          ...result.submission,
          submissionSaved: result.submissionSaved !== undefined ? result.submissionSaved : result.success || false,
          message: result.message || result.submission.message || '',
          status: result.submission.status || result.status || 'UNKNOWN'
        };
      } else {
        // Backend returns flat response
        submissionData = {
          ...result,
          submissionSaved: result.submissionSaved !== undefined ? result.submissionSaved : result.success || false
        };
      }

      // ✅ FIXED: Ensure proper success detection
      // Success = ALL tests passed AND submission was saved
      const allTestsPassed = submissionData.passedTestCases === submissionData.totalTestCases;
      const isSuccess = allTestsPassed && submissionData.submissionSaved;
      
      console.log('📊 Submission analysis:', {
        allTestsPassed,
        submissionSaved: submissionData.submissionSaved,
        isSuccess,
        passedTestCases: submissionData.passedTestCases,
        totalTestCases: submissionData.totalTestCases,
        status: submissionData.status
      });

      return submissionData;
      
    } catch (error: any) {
      console.error('❌ LeetCode submission error:', error);
      
      // ✅ Enhanced error handling
      if (error.response?.data) {
        throw new Error(error.response.data.message || 'Submission failed');
      }
      throw error;
    }
  },

  runCodeWithTemplate: async (data: {
    problemId: number;
    languageId: number;
    userCode: string;
  }) => {
    const response = await api.post('/submissions/run-template', data);
    return response.data;
  },

  getProblemTemplate: async (problemId: number, languageId: number) => {
    const response = await api.get(`/submissions/template/${problemId}/${languageId}`);
    return response.data;
  }
};

// 🚀 UTILITY FUNCTIONS
export const getStatusColorClass = (status: string): string => {
  switch (status?.toUpperCase()) {
    case 'ACCEPTED':
    case 'SUCCESS':
      return 'text-green-600 bg-green-50 border-green-200';
    case 'WRONG_ANSWER':
      return 'text-red-600 bg-red-50 border-red-200';
    case 'COMPILATION_ERROR':
    case 'COMPILE_ERROR':
    case 'ERROR':
      return 'text-red-600 bg-red-50 border-red-200';
    case 'TIME_LIMIT_EXCEEDED':
      return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    case 'MEMORY_LIMIT_EXCEEDED':
      return 'text-purple-600 bg-purple-50 border-purple-200';
    case 'RUNTIME_ERROR':
      return 'text-orange-600 bg-orange-50 border-orange-200';
    case 'PENDING':
    case 'QUEUED':
      return 'text-blue-600 bg-blue-50 border-blue-200';
    default:
      return 'text-gray-600 bg-gray-50 border-gray-200';
  }
};

export const getStatusIcon = (status: string): string => {
  switch (status?.toUpperCase()) {
    case 'ACCEPTED':
    case 'SUCCESS':
      return '✅';
    case 'WRONG_ANSWER':
      return '❌';
    case 'COMPILATION_ERROR':
    case 'COMPILE_ERROR':
    case 'ERROR':
      return '🔴';
    case 'TIME_LIMIT_EXCEEDED':
      return '⏰';
    case 'MEMORY_LIMIT_EXCEEDED':
      return '💾';
    case 'RUNTIME_ERROR':
      return '💥';
    case 'PENDING':
    case 'QUEUED':
      return '⏳';
    default:
      return '❓';
  }
};

export const getStatusMessage = (status: string): string => {
  switch (status?.toUpperCase()) {
    case 'ACCEPTED':
    case 'SUCCESS':
      return 'All test cases passed!';
    case 'WRONG_ANSWER':
      return 'Some test cases failed';
    case 'COMPILATION_ERROR':
    case 'COMPILE_ERROR':
      return 'Compilation error';
    case 'ERROR':
      return 'Runtime error';
    case 'TIME_LIMIT_EXCEEDED':
      return 'Time limit exceeded';
    case 'MEMORY_LIMIT_EXCEEDED':
      return 'Memory limit exceeded';
    case 'RUNTIME_ERROR':
      return 'Runtime error occurred';
    case 'PENDING':
      return 'Submission pending...';
    case 'QUEUED':
      return 'In queue...';
    default:
      return 'Unknown status';
  }
};

// 🚀 FIXED SUBMISSION HANDLER
export const createSubmissionHandler = (options: {
  problem: { id: number; title: string };
  selectedLanguage: { id: number; name: string };
  code: string;
  onSuccess?: (result: LeetCodeSubmissionResponse) => void;
  onError?: (error: string, details?: any) => void;
  onCompilationError?: (message: string, details: string) => void;
  onTestFailure?: (results: TestCaseResult[], failedHidden?: TestCaseResult) => void;
  setLoading?: (loading: boolean) => void;
}) => {
  return async () => {
    const { 
      problem, 
      selectedLanguage, 
      code, 
      onSuccess, 
      onError, 
      onCompilationError, 
      onTestFailure,
      setLoading 
    } = options;

    try {
      setLoading?.(true);
      
      const result = await submissionService.submitSolutionLeetCodeStyle({
        problemId: problem.id,
        languageId: selectedLanguage.id,
        userCode: code
      });

      console.log('📊 Submission result:', result);

      // ✅ FIXED: Better success/failure detection
      const allTestsPassed = result.passedTestCases === result.totalTestCases;
      const isAccepted = result.status === 'ACCEPTED' || result.status === 'SUCCESS';
      const submissionSaved = result.submissionSaved === true;

      if (result.status === 'COMPILATION_ERROR') {
        // 🔴 Compilation Error
        const message = result.message || 'Your code has compilation errors.';
        const details = result.compileOutput || result.stderr || 'No additional details available.';
        
        onCompilationError?.(message, details);
        onError?.('Compilation Error', { message, details });
        
      } else if (allTestsPassed && submissionSaved) {
        // 🎉 SUCCESS: All tests passed AND submission saved
        console.log('🎉 SUCCESS: All tests passed and submission saved');
        onSuccess?.(result);
        
      } else if (allTestsPassed && !submissionSaved) {
        // ⚠️ Edge case: Tests passed but submission not saved (shouldn't happen)
        console.warn('⚠️ Tests passed but submission not saved');
        onError?.(`Tests passed but submission failed to save: ${result.message}`, result);
        
      } else {
        // ❌ Some tests failed
        const failedCount = result.totalTestCases - result.passedTestCases;
        const message = result.message || `${failedCount} out of ${result.totalTestCases} test cases failed`;
        
        console.log('❌ FAILURE: Some tests failed', {
          passedTestCases: result.passedTestCases,
          totalTestCases: result.totalTestCases,
          failedCount
        });
        
        onTestFailure?.(
          result.testResults || [], 
          result.failedHiddenTestCase
        );
        onError?.(message, result);
      }

    } catch (error: any) {
      console.error('💥 Submission error:', error);
      const errorMessage = error.message || 'An unexpected error occurred';
      onError?.(errorMessage, error);
    } finally {
      setLoading?.(false);
    }
  };
};

export default submissionService;
