import { useState, useRef, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { problemService } from '@/services/problems';
import { 
  submissionService,
  type LeetCodeSubmissionRequest,
  type SubmissionStatusResponse,
  type SubmissionResultsResponse,
  getStatusColorClass,
  getStatusIcon,
  getStatusMessage
} from '@/services/submissions';
import { languageService } from '@/services/languages';
import MonacoCodeEditor from '@/components/editor/MonacoCodeEditor';
import Button from '@/components/common/Button';
import LoadingSpinner from '@/components/common/LoadingSpinner';
import { useEditorStore } from '@/store/editorStore';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';
import { api } from '@/services/api';
import { templateService, type TemplateResponse } from '@/services/templates';
import type { editor } from 'monaco-editor';

// 🎨 Import required icons
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  PlayIcon,
  RocketLaunchIcon,
  Cog6ToothIcon,
  SunIcon,
  MoonIcon,
  ArrowPathIcon,
  DocumentTextIcon,
  BeakerIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  CpuChipIcon
} from '@heroicons/react/24/outline';

interface TestResult {
  caseNumber: number;
  input: string;
  expectedOutput: string;
  actualOutput: string;
  passed: boolean;
  visible: boolean;
}

interface LeetCodeRunResult {
  status: string;
  testResults?: TestResult[];
  passedTestCases?: number;
  totalTestCases?: number;
  stdout?: string;
  stderr?: string;
  compileOutput?: string;
  runtimeMs?: number;
  memoryKb?: number;
  message?: string;
}

// Language mapping for Monaco Editor
const getLanguageForMonaco = (languageId: number): string => {
  const languageMap: Record<number, string> = {
    62: 'java',        // Java
    71: 'python',      // Python
    54: 'cpp',         // C++
    63: 'javascript',  // JavaScript
    50: 'c',           // C
    60: 'go',          // Go
    51: 'csharp',      // C#
    78: 'kotlin',      // Kotlin
    83: 'swift',       // Swift
    68: 'php',         // PHP
  };
  return languageMap[languageId] || 'plaintext';
};

// 🎨 Resizable Split Panel Component
interface ResizablePanelProps {
  leftPanel: React.ReactNode;
  rightPanel: React.ReactNode;
  initialLeftWidth?: number;
  minLeftWidth?: number;
  maxLeftWidth?: number;
}

const ResizableSplitPanel: React.FC<ResizablePanelProps> = ({ 
  leftPanel, 
  rightPanel, 
  initialLeftWidth = 45,
  minLeftWidth = 30,
  maxLeftWidth = 70
}) => {
  const [leftWidth, setLeftWidth] = useState(initialLeftWidth);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging || !containerRef.current) return;
    
    const containerRect = containerRef.current.getBoundingClientRect();
    const newLeftWidth = ((e.clientX - containerRect.left) / containerRect.width) * 100;
    
    if (newLeftWidth >= minLeftWidth && newLeftWidth <= maxLeftWidth) {
      setLeftWidth(newLeftWidth);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';
      
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
      };
    }
  }, [isDragging]);

  return (
    <div ref={containerRef} className="flex h-full">
      {/* Left Panel */}
      <div 
        className="flex-shrink-0 overflow-hidden"
        style={{ width: `${leftWidth}%` }}
      >
        {leftPanel}
      </div>
      
      {/* Resizable Divider */}
      <div 
        className={`flex-shrink-0 w-1 bg-gray-200 dark:bg-gray-700 hover:bg-blue-400 dark:hover:bg-blue-500 cursor-col-resize transition-colors relative group ${
          isDragging ? 'bg-blue-500' : ''
        }`}
        onMouseDown={handleMouseDown}
      >
        {/* Drag Handle */}
        <div className="absolute inset-y-0 left-1/2 transform -translate-x-1/2 w-3 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
          <div className="w-0.5 h-8 bg-gray-400 dark:bg-gray-500 rounded"></div>
          <div className="w-0.5 h-8 bg-gray-400 dark:bg-gray-500 rounded ml-0.5"></div>
        </div>
      </div>
      
      {/* Right Panel */}
      <div 
        className="flex-1 overflow-hidden"
        style={{ width: `${100 - leftWidth}%` }}
      >
        {rightPanel}
      </div>
    </div>
  );
};

// Test result parsing function
// 🔧 FIXED: Enhanced test result parsing function with better input extraction
// 🔧 COMPLETE FIX: Enhanced parseTestResultsFromOutput function
function parseTestResultsFromOutput(stdout: string): TestResult[] {
  const testResults: TestResult[] = [];
  console.log('🔍 PARSING CONSOLE OUTPUT:');
  console.log('Raw stdout:', stdout);
  
  if (!stdout || stdout.trim() === '') {
    console.warn('⚠️ Empty stdout received');
    return testResults;
  }
  
  const lines = stdout.split('\n');
  console.log(`📝 Total lines to parse: ${lines.length}`);
  
  // Step 1: Find the summary line first
  let totalTests = 0;
  let passedTests = 0;
  
  for (const line of lines) {
    const summaryMatch = line.match(/Results:\s*(\d+)\/(\d+)\s*test cases passed/);
    if (summaryMatch) {
      passedTests = parseInt(summaryMatch[1]);
      totalTests = parseInt(summaryMatch[2]);
      console.log(`📊 Found summary: ${passedTests}/${totalTests} passed`);
      break;
    }
  }
  
  if (totalTests === 0) {
    console.warn('⚠️ No test summary found in output');
    return testResults;
  }
  
  // Step 2: Build a comprehensive map of all test data
  const testDataMap = new Map<number, {
    result?: boolean;
    expected?: string;
    actual?: string;
    status?: 'PASS' | 'FAIL';
    input?: string;
    rawInput?: string;
  }>();
  
  // Initialize all test cases
  for (let i = 1; i <= totalTests; i++) {
    testDataMap.set(i, {});
  }
  
  // Step 3: Parse all available test data with enhanced input extraction
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // 🔧 ENHANCED: Parse various input formats from debug output
    // Pattern: [DEBUG] Test Case 1 - Input: '[-2,1,-3,4,-1,2,1,-5,4]'
    const debugInputMatch = line.match(/\[DEBUG\] Test Case (\d+) - Input: '(.+?)'/);
    if (debugInputMatch) {
      const testNum = parseInt(debugInputMatch[1]);
      const rawInput = debugInputMatch[2];
      if (testDataMap.has(testNum)) {
        testDataMap.get(testNum)!.input = rawInput;
        testDataMap.get(testNum)!.rawInput = rawInput;
      }
      console.log(`🔍 Debug input: Test ${testNum} = '${rawInput}'`);
      continue;
    }
    
    // 🔧 ENHANCED: Parse input without quotes
    // Pattern: [DEBUG] Test Case 1 - Input: [-2,1,-3,4,-1,2,1,-5,4]
    const debugInputNoQuotesMatch = line.match(/\[DEBUG\] Test Case (\d+) - Input: (.+?)$/);
    if (debugInputNoQuotesMatch) {
      const testNum = parseInt(debugInputNoQuotesMatch[1]);
      const rawInput = debugInputNoQuotesMatch[2].trim();
      if (testDataMap.has(testNum) && !testDataMap.get(testNum)!.input) {
        testDataMap.get(testNum)!.input = rawInput;
        testDataMap.get(testNum)!.rawInput = rawInput;
      }
      console.log(`🔍 Debug input (no quotes): Test ${testNum} = '${rawInput}'`);
      continue;
    }
    
    // 🔧 ENHANCED: Parse comment-style input from your backend
    // Pattern: # Input: [-2,1,-3,4,-1,2,1,-5,4]
    const commentInputMatch = line.match(/^\s*#\s*Input:\s*(.+?)$/);
    if (commentInputMatch) {
      const rawInput = commentInputMatch[1].trim();
      // Find the closest test case number from nearby lines
      for (let j = Math.max(0, i - 5); j <= Math.min(lines.length - 1, i + 5); j++) {
        const nearbyLine = lines[j];
        const testNumMatch = nearbyLine.match(/Test Case (\d+)/);
        if (testNumMatch) {
          const testNum = parseInt(testNumMatch[1]);
          if (testDataMap.has(testNum) && !testDataMap.get(testNum)!.input) {
            testDataMap.get(testNum)!.input = rawInput;
            testDataMap.get(testNum)!.rawInput = rawInput;
            console.log(`🔍 Comment input: Test ${testNum} = '${rawInput}'`);
            break;
          }
        }
      }
      continue;
    }
    
    // 🔧 ENHANCED: Parse from Python-style comments
    // Pattern: # Test Case 1
    if (line.match(/^\s*#\s*Test Case (\d+)/)) {
      const testNumMatch = line.match(/^\s*#\s*Test Case (\d+)/);
      if (testNumMatch) {
        const testNum = parseInt(testNumMatch[1]);
        // Look for input in the next few lines
        for (let j = i + 1; j < Math.min(i + 5, lines.length); j++) {
          const nextLine = lines[j].trim();
          // Check for input patterns
          if (nextLine.match(/^\s*#\s*Input:/)) {
            const inputMatch = nextLine.match(/^\s*#\s*Input:\s*(.+?)$/);
            if (inputMatch && testDataMap.has(testNum)) {
              const rawInput = inputMatch[1].trim();
              testDataMap.get(testNum)!.input = rawInput;
              testDataMap.get(testNum)!.rawInput = rawInput;
              console.log(`🔍 Sequential input: Test ${testNum} = '${rawInput}'`);
              break;
            }
          }
        }
      }
      continue;
    }
    
    // Parse: "[DEBUG] Test Case 50 - Result: False"
    const debugResultMatch = line.match(/\[DEBUG\] Test Case (\d+) - Result: (True|False)/);
    if (debugResultMatch) {
      const testNum = parseInt(debugResultMatch[1]);
      const result = debugResultMatch[2] === 'True';
      if (testDataMap.has(testNum)) {
        testDataMap.get(testNum)!.result = result;
      }
      console.log(`🔍 Debug result: Test ${testNum} = ${result}`);
      continue;
    }
    
    // Parse: "[DEBUG] Test Case 50 - Expected: '6'"
    const debugExpectedMatch = line.match(/\[DEBUG\] Test Case (\d+) - Expected: '(.+?)'/);
    if (debugExpectedMatch) {
      const testNum = parseInt(debugExpectedMatch[1]);
      const expected = debugExpectedMatch[2];
      if (testDataMap.has(testNum)) {
        testDataMap.get(testNum)!.expected = expected;
      }
      console.log(`🔍 Debug expected: Test ${testNum} = '${expected}'`);
      continue;
    }
    
    // Parse: "[DEBUG] Test Case 50 - Actual: '6'"
    const debugActualMatch = line.match(/\[DEBUG\] Test Case (\d+) - Actual: '(.+?)'/);
    if (debugActualMatch) {
      const testNum = parseInt(debugActualMatch[1]);
      const actual = debugActualMatch[2];
      if (testDataMap.has(testNum)) {
        testDataMap.get(testNum)!.actual = actual;
      }
      console.log(`🔍 Debug actual: Test ${testNum} = '${actual}'`);
      continue;
    }
    
    // Parse: "Test Case 50: PASS" or "Test Case 50: FAIL"
    const statusMatch = line.match(/^Test Case (\d+): (PASS|FAIL)$/);
    if (statusMatch) {
      const testNum = parseInt(statusMatch[1]);
      const status = statusMatch[2] as 'PASS' | 'FAIL';
      if (testDataMap.has(testNum)) {
        testDataMap.get(testNum)!.status = status;
      }
      console.log(`🔍 Status: Test ${testNum} = ${status}`);
      continue;
    }
  }
  
  // 🔧 ENHANCED: If we don't have inputs from debug output, try to extract from backend problem data
  // You might have test case data available in your component props/state
  if (Array.from(testDataMap.values()).every(data => !data.input)) {
    console.log('🔍 No debug inputs found, looking for alternative sources...');
    
    // Try to get test case data from your backend/props if available
    // This is a fallback - you might need to adjust based on your data structure
    for (let testNum = 1; testNum <= totalTests; testNum++) {
      const testData = testDataMap.get(testNum)!;
      if (!testData.input) {
        // Set a more descriptive fallback
        testData.input = `Test case ${testNum}`;
        console.log(`⚠️ Using fallback input for Test ${testNum}`);
      }
    }
  }
  
  // Step 4: Build TestResult array with proper input handling
  let foundPassedCount = 0;
  let foundFailedCount = 0;
  
  for (let testNum = 1; testNum <= totalTests; testNum++) {
    const testData = testDataMap.get(testNum)!;
    
    // Determine if test passed using multiple sources
    let testPassed: boolean;
    
    if (testData.status) {
      testPassed = testData.status === 'PASS';
    } else if (testData.result !== undefined) {
      testPassed = testData.result;
    } else {
      // Smart inference: first N tests passed, rest failed
      testPassed = testNum <= passedTests;
    }
    
    if (testPassed) {
      foundPassedCount++;
    } else {
      foundFailedCount++;
    }
    
    // 🔧 ENHANCED: Better input display with proper formatting
    let displayInput = testData.input || testData.rawInput || `Test case ${testNum}`;
    
    // Clean up the input display
    if (displayInput !== `Test case ${testNum}`) {
      displayInput = displayInput
        .replace(/^nums\s*=\s*/, '') // Remove 'nums = ' prefix
        .trim();
    }
    
    // Improved TestResult with proper input display
    const testResult: TestResult = {
      caseNumber: testNum,
      input: displayInput,
      expectedOutput: testData.expected || (testPassed ? 'Correct' : 'Expected output'),
      actualOutput: testData.actual || (testPassed ? 'Correct' : 'Incorrect output'),
      passed: testPassed,
      visible: true
    };
    
    testResults.push(testResult);
    
    if (!testPassed) {
      console.log(`❌ FAILED TEST ${testNum}:`, {
        input: testResult.input,
        expected: testResult.expectedOutput,
        actual: testResult.actualOutput
      });
    } else {
      console.log(`✅ PASSED TEST ${testNum}:`, {
        input: testResult.input,
        output: testResult.expectedOutput
      });
    }
  }
  
  console.log(`📊 PARSING COMPLETE: ${foundPassedCount} passed, ${foundFailedCount} failed`);
  console.log('🔍 All parsed test results:', testResults);
  
  return testResults.sort((a, b) => a.caseNumber - b.caseNumber);
}


export default function ProblemDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  
  const { 
    selectedLanguage, 
    setSelectedLanguage, 
    code, 
    setCode, 
    theme, 
    setTheme 
  } = useEditorStore();
  
  // 🔒 AUTH: Get authentication state
  const { token, isAuthenticated } = useAuthStore();
  
  // Template-related state
  const [isCodeModified, setIsCodeModified] = useState(false);
  const [isLoadingTemplate, setIsLoadingTemplate] = useState(false);
  const [currentTemplate, setCurrentTemplate] = useState<TemplateResponse | null>(null);
  
  // Existing state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [runResult, setRunResult] = useState<any>(null);
  const [showRunResult, setShowRunResult] = useState(false);
  
  // LeetCode-style results
  const [leetcodeResult, setLeetcodeResult] = useState<LeetCodeRunResult | null>(null);
  const [showLeetcodeResult, setShowLeetcodeResult] = useState(false);
  const [isLeetcodeRunning, setIsLeetcodeRunning] = useState(false);
  const [isLeetcodeSubmitting, setIsLeetcodeSubmitting] = useState(false);

  // LeetCode-style submission state
  const [isLeetCodeSubmitting, setIsLeetCodeSubmitting] = useState(false);
  const [submissionStatus, setSubmissionStatus] = useState<SubmissionStatusResponse | null>(null);
  const [submissionResults, setSubmissionResults] = useState<SubmissionResultsResponse | null>(null);
  const [showLeetCodeResults, setShowLeetCodeResults] = useState(false);
  const [progressMessage, setProgressMessage] = useState<string>('');

  // Better bottom panel state with proper sizing
  const [bottomPanelHeight, setBottomPanelHeight] = useState(350);
  const [activeBottomTab, setActiveBottomTab] = useState<'testcase' | 'result' | 'submissions'>('testcase');
  const [showBottomPanel, setShowBottomPanel] = useState(true);

  // Fetch problem details
  const { data: problem, isLoading } = useQuery({
    queryKey: ['problem', id],
    queryFn: () => problemService.getProblem(Number(id)),
    enabled: !!id
  });

  // Fetch available languages
  const { data: languages } = useQuery({
    queryKey: ['languages'],
    queryFn: languageService.getLanguages
  });

  // AUTH PROTECTION
  useEffect(() => {
    if (!isAuthenticated && !token) {
      console.log('User not authenticated - code execution disabled');
    }
  }, [isAuthenticated, token, navigate]);

  // Validation functions
  const validateCodeForSubmission = async (code: string): Promise<{ canSubmit: boolean; reason?: string }> => {
    if (!code.trim()) {
      return { canSubmit: false, reason: 'Please write some code first!' };
    }

    const defaultTemplate = templateService.getDefaultTemplate(selectedLanguage, problem?.title || '');
    if (code.trim() === defaultTemplate.trim()) {
      return { canSubmit: false, reason: 'Please modify the template before submitting!' };
    }

    if (currentTemplate?.template) {
      const templateLines = currentTemplate.template.split('\n').filter(line => line.trim() !== '');
      const codeLines = code.split('\n').filter(line => line.trim() !== '');
      
      const similarity = calculateCodeSimilarity(templateLines, codeLines);
      if (similarity > 0.9) {
        return { canSubmit: false, reason: 'Please implement the solution before submitting!' };
      }
    }

    const placeholderPatterns = [
      /\/\/ TODO:/i,
      /\/\/ IMPLEMENT:/i,
      /throw new Error\("Not implemented"\)/i,
      /return null;?\s*\/\/.*implement/i,
      /return 0;?\s*\/\/.*implement/i,
      /pass\s*#.*implement/i,
      /print\(".*implement.*"\)/i,
    ];

    for (const pattern of placeholderPatterns) {
      if (pattern.test(code)) {
        return { canSubmit: false, reason: 'Please complete the implementation before submitting!' };
      }
    }

    return { canSubmit: true };
  };

  const calculateCodeSimilarity = (templateLines: string[], codeLines: string[]): number => {
    const templateCode = templateLines.join('\n').replace(/\s+/g, ' ').trim();
    const userCode = codeLines.join('\n').replace(/\s+/g, ' ').trim();
    
    if (templateCode.length === 0) return 0;
    
    let matches = 0;
    const minLength = Math.min(templateCode.length, userCode.length);
    
    for (let i = 0; i < minLength; i++) {
      if (templateCode[i] === userCode[i]) {
        matches++;
      }
    }
    
    return matches / Math.max(templateCode.length, userCode.length);
  };

  const shouldRequireTestRun = (): { requireTest: boolean; reason?: string } => {
    const hasRunLeetcodeTests = showLeetcodeResult && leetcodeResult;
    const hasRunQuickTests = showRunResult && runResult;
    
    if (!hasRunLeetcodeTests && !hasRunQuickTests) {
      return { 
        requireTest: true, 
        reason: 'Please run tests first to verify your solution!' 
      };
    }

    if (hasRunLeetcodeTests && leetcodeResult) {
      if (leetcodeResult.status === 'ERROR') {
        return { 
          requireTest: true, 
          reason: 'Your code has errors. Please fix them before submitting!' 
        };
      }
      
      if (leetcodeResult.status !== 'SUCCESS' && leetcodeResult.status !== 'ACCEPTED') {
        return { 
          requireTest: true, 
          reason: 'Your tests are failing. Please fix your solution before submitting!' 
        };
      }

      if (leetcodeResult.passedTestCases !== undefined && leetcodeResult.totalTestCases !== undefined) {
        if (leetcodeResult.passedTestCases < leetcodeResult.totalTestCases) {
          return { 
            requireTest: true, 
            reason: `Only ${leetcodeResult.passedTestCases}/${leetcodeResult.totalTestCases} test cases passed. Please fix your solution!` 
          };
        }
      }
      
      if (leetcodeResult.totalTestCases === 0 || leetcodeResult.totalTestCases === undefined) {
        return { 
          requireTest: true, 
          reason: 'No test cases were executed. Please run tests again!' 
        };
      }
    }

    if (hasRunQuickTests && runResult && !hasRunLeetcodeTests) {
      if (runResult.status !== 'SUCCESS') {
        return { 
          requireTest: true, 
          reason: 'Your quick test failed. Please fix your solution before submitting!' 
        };
      }
    }

    return { requireTest: false };
  };

  const handleSmartSubmission = async () => {
    if (!token || !isAuthenticated) {
      toast.error('🔒 Please login to submit your solution!', {
        duration: 5000,
        icon: '🔐'
      });
      return;
    }

    const codeValidation = await validateCodeForSubmission(code);
    if (!codeValidation.canSubmit) {
      toast.error(codeValidation.reason!);
      return;
    }

    const testValidation = shouldRequireTestRun();
    if (testValidation.requireTest) {
      toast.error(`🛑 ${testValidation.reason}`);
      toast.info('💡 Click "🧪 Run Tests" to verify your solution first!');
      return;
    }

    if (showLeetcodeResult && leetcodeResult) {
      if (leetcodeResult.status === 'ERROR') {
        toast.error('🔴 Your code has errors. Please fix them before submitting!');
        return;
      }
      
      if (leetcodeResult.compileOutput && leetcodeResult.compileOutput.trim() !== '') {
        toast.error('🔴 Compilation error detected. Please fix your code!');
        return;
      }
      
      if (leetcodeResult.stderr && leetcodeResult.stderr.trim() !== '') {
        toast.error('💥 Runtime error detected. Please fix your code!');
        return;
      }
    }

    const finalConfirm = window.confirm(
      '🚀 Ready to submit your solution?\n\n✅ Your tests are passing!\n\nThis will be recorded in your submission history.'
    );
    
    if (!finalConfirm) {
      return;
    }

    await handleLeetCodeAdvancedSubmit();
  };

  const handleSmartTestRun = async () => {
    if (!token || !isAuthenticated) {
      toast.error('🔒 Please login to run tests!', {
        duration: 4000,
        icon: '🔐'
      });
      return;
    }

    if (!code.trim()) {
      toast.error('Please write some code first!');
      return;
    }

    const codeValidation = await validateCodeForSubmission(code);
    if (!codeValidation.canSubmit) {
      toast.warning(`⚠️ ${codeValidation.reason} Tests may not work properly.`);
    }

    setShowLeetcodeResult(false);
    setShowLeetCodeResults(false);
    setShowRunResult(false);
    
    // Switch to result tab and show bottom panel
    setActiveBottomTab('result');
    setShowBottomPanel(true);
    
    await handleLeetCodeRun();
  };

  // Template loading logic
  useEffect(() => {
    const loadTemplate = async () => {
      if (!problem?.id || !selectedLanguage || !token || isCodeModified) {
        console.log('⏭️ Skipping template load:', {
          problem: !!problem?.id,
          selectedLanguage,
          token: !!token,
          isCodeModified
        });
        return;
      }

      setIsLoadingTemplate(true);
      try {
        console.log(`🔄 Loading template for problem ${problem.id}, language ${selectedLanguage}`);
        
        const templateData = await templateService.getTemplate(problem.id, selectedLanguage);
        
        setCurrentTemplate(templateData);
        setCode(templateData.template);
        setIsCodeModified(false);
        
        console.log(`✅ Template loaded successfully:`, {
          problem: templateData.problemTitle,
          language: templateData.language,
          templateLength: templateData.template.length,
          success: templateData.success
        });

        if (templateData.success) {
          console.log('🎯 Using backend template');
        } else if (templateData.error) {
          console.warn('⚠️ Template fallback used:', templateData.error);
          if (templateData.error.includes('fallback template with problem data')) {
            toast.warning('Using problem-specific template');
          } else {
            toast.warning('Using default template - backend unavailable');
          }
        }
        
      } catch (error: any) {
        console.error('❌ Error loading template:', error);
        
        const fallbackTemplate = templateService.getDefaultTemplate(selectedLanguage, problem.title);
        const defaultTemplateData: TemplateResponse = {
          template: fallbackTemplate,
          language: getLanguageForMonaco(selectedLanguage),
          imports: '',
          problemTitle: problem.title,
          functionName: 'solution',
          returnType: 'int',
          usesTemplate: true,
          success: false,
          error: 'Using absolute fallback template'
        };
        
        setCurrentTemplate(defaultTemplateData);
        setCode(fallbackTemplate);
        setIsCodeModified(false);
        
        console.log('📝 Using absolute fallback template');
        toast.error('Using default template - service unavailable');
      } finally {
        setIsLoadingTemplate(false);
      }
    };

    loadTemplate();
  }, [selectedLanguage, problem?.id, token, isCodeModified, setCode]);

  useEffect(() => {
    if (problem && selectedLanguage && !code && !isLoadingTemplate && !currentTemplate) {
      console.log('🎯 Initializing with default template');
      const defaultTemplate = templateService.getDefaultTemplate(selectedLanguage, problem.title);
      setCode(defaultTemplate);
    }
  }, [problem, selectedLanguage, code, isLoadingTemplate, currentTemplate, setCode]);

  // Mutations
  const submitMutation = useMutation({
    mutationFn: (data: { problemId: number; languageId: number; sourceCode: string }) =>
      submissionService.submitCode(data),
    onSuccess: () => {
      toast.success('Solution submitted successfully!');
      queryClient.invalidateQueries({ queryKey: ['submissions'] });
      setIsSubmitting(false);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Submission failed');
      setIsSubmitting(false);
    }
  });

  const runCodeMutation = useMutation({
    mutationFn: (data: { languageId: number; sourceCode: string; input?: string }) =>
      submissionService.runCode(data),
    onSuccess: (result) => {
      setRunResult(result);
      setShowRunResult(true);
      setIsRunning(false);
      
      if (result.status === 'SUCCESS') {
        toast.success('Code executed successfully!');
      } else if (result.status === 'COMPILE_ERROR') {
        toast.error('Compilation failed!');
      } else if (result.status === 'RUNTIME_ERROR') {
        toast.error('Runtime error occurred!');
      } else {
        toast.error('Code execution failed');
      }
    },
    onError: (error: any) => {
      if (error.response?.status === 401) {
        toast.error('🔒 Authentication expired. Please login again!');
      } else {
        toast.error(error.response?.data?.message || 'Code execution failed');
      }
      setIsRunning(false);
    }
  });

  const runLeetCodeMutation = useMutation({
    mutationFn: async (userCode: string) => {
      if (!token || !id) {
        throw new Error('Authentication required');
      }

      console.log('🏃 Running LeetCode-style test...', {
        problemId: id,
        languageId: selectedLanguage,
        codeLength: userCode.length
      });

      const response = await api.post('/submissions/run-template', {
        problemId: Number(id),
        languageId: selectedLanguage,
        userCode
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      console.log('✅ LeetCode run response:', response.data);
      return response.data;
    },
    onSuccess: (result: any) => {
      console.log('🚀 Backend Response:', result);
      
      const parsedResult: LeetCodeRunResult = {
        status: result.status || 'UNKNOWN',
        passedTestCases: result.passedTestCases || 0,
        totalTestCases: result.totalTestCases || 0,
        runtimeMs: result.runtimeMs,
        memoryKb: result.memoryKb,
        stdout: result.stdout,
        stderr: result.stderr,
        compileOutput: result.compileOutput,
        message: result.message,
        testResults: []
      };

      if (result.stdout) {
        console.log('🔍 Parsing test results from stdout...');
        const testResults = parseTestResultsFromOutput(result.stdout);
        parsedResult.testResults = testResults;
        
        const passedCount = testResults.filter(test => test.passed).length;
        const failedCount = testResults.length - passedCount;
        
        parsedResult.passedTestCases = passedCount;
        parsedResult.totalTestCases = testResults.length;
        
        console.log(`📊 Parsing Summary: ${passedCount}/${testResults.length} tests passed, ${failedCount} failed`);
      }

      if (result.testResults && Array.isArray(result.testResults)) {
        console.log('📥 Using backend test results:', result.testResults.length);
        parsedResult.testResults = result.testResults;
      }

      if (parsedResult.testResults.length > 0) {
        console.log('✅ Setting results to display:', parsedResult.testResults.length, 'test cases');
      }

      setLeetcodeResult(parsedResult);
      setShowLeetcodeResult(true);
      setIsLeetcodeRunning(false);

      if (parsedResult.status === 'SUCCESS' || parsedResult.status === 'COMPLETED') {
        const failedCount = parsedResult.totalTestCases! - parsedResult.passedTestCases!;
        if (failedCount === 0) {
          toast.success(`🎉 All tests passed! (${parsedResult.passedTestCases}/${parsedResult.totalTestCases})`);
        } else {
          toast.error(`❌ ${failedCount} test case(s) failed (${parsedResult.passedTestCases}/${parsedResult.totalTestCases} passed)`);
          toast.info('💡 Check the detailed results below to see which tests failed');
        }
      } else {
        toast.error(`❌ Test execution failed: ${parsedResult.status}`);
      }
    },
    onError: (error: any) => {
      console.error('❌ LeetCode run error:', error);
      if (error.response?.status === 401) {
        toast.error('🔒 Authentication expired. Please login again!');
      } else {
        toast.error(error.response?.data?.message || 'Failed to run tests');
      }
      setIsLeetcodeRunning(false);
    }
  });

  const submitLeetCodeMutation = useMutation({
    mutationFn: async (userCode: string) => {
      if (!token || !id) {
        throw new Error('Authentication required');
      }

      console.log('🚀 Submitting LeetCode-style solution...', {
        problemId: id,
        languageId: selectedLanguage,
        codeLength: userCode.length
      });

      const response = await api.post('/submissions/submit-template', {
        problemId: Number(id),
        languageId: selectedLanguage,
        userCode
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      console.log('✅ LeetCode submit response:', response.data);
      return response.data;
    },
    onSuccess: (result: any) => {
      toast.success('🎉 Solution submitted successfully!');
      queryClient.invalidateQueries({ queryKey: ['submissions'] });
      setIsLeetcodeSubmitting(false);
      
      if (result.status) {
        if (result.status === 'ACCEPTED') {
          toast.success('🏆 All test cases passed!');
        } else {
          toast.error(`Result: ${result.status}`);
        }
      }
    },
    onError: (error: any) => {
      console.error('❌ LeetCode submit error:', error);
      if (error.response?.status === 401) {
        toast.error('🔒 Authentication expired. Please login again!');
      } else {
        toast.error(error.response?.data?.message || 'Failed to submit solution');
      }
      setIsLeetcodeSubmitting(false);
    }
  });

  // Event handlers
  useEffect(() => {
    const handleEditorSave = () => {
      toast.success('Code saved locally!');
    };

    const handleEditorRun = () => {
      if (!isRunning && !isLeetcodeRunning && !isLeetCodeSubmitting && code.trim()) {
        handleSmartTestRun();
      }
    };

    const handleEditorSubmit = () => {
      if (!isSubmitting && !isLeetcodeSubmitting && !isLeetCodeSubmitting && code.trim()) {
        handleSmartSubmission();
      }
    };

    window.addEventListener('editor-save', handleEditorSave);
    window.addEventListener('editor-run', handleEditorRun);
    window.addEventListener('editor-submit', handleEditorSubmit);

    return () => {
      window.removeEventListener('editor-save', handleEditorSave);
      window.removeEventListener('editor-run', handleEditorRun);
      window.removeEventListener('editor-submit', handleEditorSubmit);
    };
  }, [code, isRunning, isSubmitting, isLeetcodeRunning, isLeetcodeSubmitting, isLeetCodeSubmitting]);

  const handleCodeChange = (value: string) => {
    setCode(value);
    if (currentTemplate && value !== currentTemplate.template) {
      setIsCodeModified(true);
    } else if (!currentTemplate && value.trim() !== '') {
      setIsCodeModified(true);
    }
  };

  const handleLanguageChange = (newLanguageId: number) => {
    console.log(`🔄 Language changed from ${selectedLanguage} to ${newLanguageId}`);
    setSelectedLanguage(newLanguageId);
    setIsCodeModified(false);
    setCurrentTemplate(null);
    
    setShowLeetcodeResult(false);
    setShowRunResult(false);
    setShowLeetCodeResults(false);
    setSubmissionStatus(null);
    setSubmissionResults(null);
  };

  const handleSubmit = () => {
    if (!token || !isAuthenticated) {
      toast.error('🔒 Please login to submit solution!');
      return;
    }

    if (!code.trim()) {
      toast.error('Please write some code first!');
      return;
    }

    if (!problem) return;

    setIsSubmitting(true);
    submitMutation.mutate({
      problemId: problem.id,
      languageId: selectedLanguage,
      sourceCode: code
    });
  };

  const handleRunCode = (input?: string) => {
    if (!token || !isAuthenticated) {
      toast.error('🔒 Please login to run code!', {
        duration: 4000,
        icon: '🔐'
      });
      return;
    }

    if (!code.trim()) {
      toast.error('Please write some code first!');
      return;
    }

    setIsRunning(true);
    runCodeMutation.mutate({
      languageId: selectedLanguage,
      sourceCode: code,
      input: input || undefined
    });
  };

  const handleLeetCodeRun = () => {
    if (!token || !isAuthenticated) {
      toast.error('🔒 Please login to run tests!', {
        duration: 4000,
        icon: '🔐'
      });
      return;
    }

    if (!code.trim()) {
      toast.error('Please write some code first!');
      return;
    }

    setIsLeetcodeRunning(true);
    setShowLeetcodeResult(false);
    setShowLeetCodeResults(false);
    runLeetCodeMutation.mutate(code);
  };

  const handleLeetCodeSubmit = () => {
    if (!token || !isAuthenticated) {
      toast.error('🔒 Please login to submit solution!', {
        duration: 4000,
        icon: '🔐'
      });
      return;
    }

    if (!code.trim()) {
      toast.error('Please write some code first!');
      return;
    }

    const defaultTemplate = templateService.getDefaultTemplate(selectedLanguage, problem?.title || '');
    if (code.trim() === defaultTemplate.trim()) {
      toast.error('Please modify the code before submitting!');
      return;
    }

    setIsLeetcodeSubmitting(true);
    submitLeetCodeMutation.mutate(code);
  };

  const handleLeetCodeAdvancedSubmit = async () => {
    if (!code.trim()) {
      toast.error('Please write some code first!');
      return;
    }

    const defaultTemplate = templateService.getDefaultTemplate(selectedLanguage, problem?.title || '');
    if (code.trim() === defaultTemplate.trim()) {
      toast.error('Please modify the code before submitting!');
      return;
    }

    setIsLeetCodeSubmitting(true);
    
    try {
      const submissionData = {
        problemId: parseInt(id!),
        languageId: selectedLanguage,
        userCode: code
      };

      console.log('🚀 Submitting solution with hidden test cases:', submissionData);

      const result = await submissionService.submitSolutionLeetCodeStyle(submissionData);
      
      console.log('✅ Submission result:', result);

      const allTestsPassed = result.passedTestCases === result.totalTestCases;
      const submissionSaved = result.submissionSaved === true;
      const isSuccess = allTestsPassed && submissionSaved;

      console.log('📊 Success Analysis:', {
        allTestsPassed,
        submissionSaved,
        isSuccess,
        passedTestCases: result.passedTestCases,
        totalTestCases: result.totalTestCases,
        status: result.status
      });

      if (isSuccess) {
        toast.success('🎉 Congratulations! All test cases passed. Solution accepted!', {
          duration: 5000,
          icon: '🏆'
        });
        
        setSubmissionResults({
          ...result,
          statusInfo: {
            icon: '🏆',
            color: 'green',
            message: 'Congratulations! All test cases passed. Solution accepted!'
          }
        });
        setShowLeetCodeResults(true);
        setActiveBottomTab('result');
        setShowBottomPanel(true);
        
      } else if (allTestsPassed && !submissionSaved) {
        console.warn('⚠️ Tests passed but submission not saved');
        toast.error('❌ Tests passed but submission failed to save');
        toast.info('🔄 Please try submitting again');
        
      } else if (!allTestsPassed) {
        const failedCount = result.totalTestCases - result.passedTestCases;
        
        if (result.failedHiddenTestCase) {
          toast.error('❌ Submission failed', {
            duration: 4000
          });
          toast.info('🔍 Failed hidden test case - check the details below', {
            duration: 4000
          });
          
          setSubmissionResults({
            ...result,
            statusInfo: {
              icon: '🔍',
              color: 'red',
              message: `Failed ${failedCount} test case(s) - fix the edge case!`
            }
          });
          setShowLeetCodeResults(true);
          setActiveBottomTab('result');
          setShowBottomPanel(true);
          
        } else {
          toast.error(`❌ ${failedCount} out of ${result.totalTestCases} test cases failed`);
        }
        
      } else {
        toast.error('❌ Submission failed');
        if (result.message) {
          toast.error(result.message);
        }
      }

    } catch (error: any) {
      console.error('❌ Submission error:', error);
      if (error.response?.status === 401) {
        toast.error('🔒 Authentication expired. Please login again!');
      } else {
        toast.error(error.response?.data?.message || 'Failed to submit solution');
      }
    } finally {
      setIsLeetCodeSubmitting(false);
    }
  };

  const handleEditorMount = (editor: editor.IStandaloneCodeEditor) => {
    editorRef.current = editor;
  };

  const formatCode = () => {
    if (editorRef.current) {
      editorRef.current.getAction('editor.action.formatDocument')?.run();
      toast.success('Code formatted!');
    }
  };

  const resetCode = async () => {
    if (currentTemplate?.template) {
      setCode(currentTemplate.template);
      setIsCodeModified(false);
      toast.success('Code reset to template!');
    } else if (problem?.id && selectedLanguage && token) {
      setIsLoadingTemplate(true);
      try {
        console.log('🔄 Reloading template using service...');
        const templateData = await templateService.getTemplate(problem.id, selectedLanguage);
        
        setCurrentTemplate(templateData);
        setCode(templateData.template);
        setIsCodeModified(false);
        
        if (templateData.success) {
          toast.success('Code reset to template!');
        } else {
          toast.success('Code reset to fallback template!');
          if (templateData.error) {
            console.warn('Template fallback reason:', templateData.error);
          }
        }
      } catch (error) {
        console.error('❌ Error reloading template:', error);
        const fallbackTemplate = templateService.getDefaultTemplate(selectedLanguage, problem.title);
        setCode(fallbackTemplate);
        setIsCodeModified(false);
        toast.success('Code reset to default template!');
      } finally {
        setIsLoadingTemplate(false);
      }
    } else {
      const fallbackTemplate = templateService.getDefaultTemplate(selectedLanguage, problem?.title || '');
      setCode(fallbackTemplate);
      setIsCodeModified(false);
      toast.success('Code reset!');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Problem Not Found</h2>
          <p className="text-gray-600 dark:text-gray-400">The problem you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  // Problem Description Panel
  const problemDescriptionPanel = (
    <div className="h-full flex flex-col bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="flex-shrink-0 p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-start justify-between mb-3">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white pr-4">
            {problem.id}. {problem.title}
          </h1>
          <span className={`px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
            problem.difficulty === 'EASY' 
              ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
              : problem.difficulty === 'MEDIUM'
              ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
              : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
          }`}>
            {problem.difficulty}
          </span>
        </div>

        {/* Quick Stats */}
        <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
          {problem.acceptanceRate && (
            <span className="flex items-center gap-1">
              <CheckCircleIcon className="w-3 h-3" />
              {problem.acceptanceRate}% Accepted
            </span>
          )}
          {problem.likes_count && (
            <span className="flex items-center gap-1">
              👍 {problem.likes_count}
            </span>
          )}
        </div>

        {/* Tags */}
        {problem.tags && problem.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {problem.tags.slice(0, 4).map((tag: string, index: number) => (
              <span 
                key={index}
                className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded"
              >
                {tag}
              </span>
            ))}
            {problem.tags.length > 4 && (
              <span className="px-2 py-1 text-xs text-gray-400 dark:text-gray-500">
                +{problem.tags.length - 4} more
              </span>
            )}
          </div>
        )}
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Auth Warning */}
        {!isAuthenticated && (
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
            <div className="flex items-center gap-2">
              <div className="text-amber-600 dark:text-amber-400">🔒</div>
              <div>
                <p className="text-xs text-amber-800 dark:text-amber-200 font-medium">
                  Login Required
                </p>
                <p className="text-xs text-amber-700 dark:text-amber-300 mt-1">
                  You need to login to run tests and submit solutions.
                </p>
                <button 
                  onClick={() => navigate('/login')}
                  className="text-amber-700 dark:text-amber-300 hover:text-amber-900 dark:hover:text-amber-100 underline text-xs font-medium mt-1"
                >
                  Login Now →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Test Status Banner */}
        {showLeetcodeResult && leetcodeResult && (
          leetcodeResult.status !== 'SUCCESS' || 
          (leetcodeResult.passedTestCases !== undefined && 
           leetcodeResult.totalTestCases !== undefined && 
           leetcodeResult.passedTestCases < leetcodeResult.totalTestCases)
        ) && (
          <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 p-3 rounded-r-lg">
            <div className="flex items-center gap-2">
              <XCircleIcon className="w-4 h-4 text-red-600 dark:text-red-400" />
              <div>
                <p className="text-red-800 dark:text-red-200 font-medium text-sm">
                  {leetcodeResult.totalTestCases! - leetcodeResult.passedTestCases!} test case(s) failed
                </p>
                <p className="text-red-600 dark:text-red-300 text-xs mt-1">
                  Check the test results to fix your solution.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Success Banner */}
        {showLeetcodeResult && leetcodeResult && 
         leetcodeResult.status === 'SUCCESS' && 
         leetcodeResult.passedTestCases === leetcodeResult.totalTestCases && (
          <div className="bg-green-50 dark:bg-green-900/20 border-l-4 border-green-500 p-3 rounded-r-lg">
            <div className="flex items-center gap-2">
              <CheckCircleIcon className="w-4 h-4 text-green-600 dark:text-green-400" />
              <div>
                <p className="text-green-800 dark:text-green-200 font-medium text-sm">
                  All {leetcodeResult.totalTestCases} tests passed! 🎉
                </p>
                <p className="text-green-600 dark:text-green-300 text-xs mt-1">
                  Ready to submit your solution.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Problem Description */}
        <div className="prose dark:prose-invert prose-sm max-w-none">
          <div className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
            {problem.description}
          </div>
        </div>

        {/* Sample Test Case */}
        {problem.sampleInput && problem.sampleOutput && (
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <BeakerIcon className="w-4 h-4" />
              Sample Test Case
            </h3>
            <div className="space-y-3">
              <div>
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Input:</p>
                <pre className="bg-gray-100 dark:bg-gray-900 p-3 rounded-lg text-xs overflow-x-auto border font-mono text-gray-800 dark:text-gray-200">
                  {problem.sampleInput}
                </pre>
              </div>
              <div>
                <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">Output:</p>
                <pre className="bg-gray-100 dark:bg-gray-900 p-3 rounded-lg text-xs overflow-x-auto border font-mono text-gray-800 dark:text-gray-200">
                  {problem.sampleOutput}
                </pre>
              </div>
            </div>
          </div>
        )}

        {/* Explanation */}
        {problem.explanation && (
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">Explanation</h3>
            <div className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
              {problem.explanation}
            </div>
          </div>
        )}

        {/* Constraints */}
        {problem.constraints && (
          <div>
            <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">Constraints</h3>
            <div className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">
              {problem.constraints}
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // Code Editor Panel with proper layout and footer avoidance
  const codeEditorPanel = (
    <div className="h-full flex flex-col bg-white dark:bg-gray-800 relative">
      {/* Top Section: Editor */}
      <div 
        className="flex-shrink-0 flex flex-col border-b border-gray-200 dark:border-gray-700"
        style={{ 
          height: showBottomPanel 
            ? `calc(100% - ${bottomPanelHeight}px)` 
            : '100%' 
        }}
      >
        {/* Toolbar */}
        <div className="flex-shrink-0 flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
          <div className="flex items-center space-x-3">
            {/* Language Selector */}
            <div className="flex items-center space-x-2">
              <label className="text-xs font-medium text-gray-700 dark:text-gray-300">
                Language:
              </label>
              <select
                value={selectedLanguage}
                onChange={(e) => handleLanguageChange(Number(e.target.value))}
                className="px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                disabled={isRunning || isSubmitting || isLeetcodeRunning || isLeetcodeSubmitting || isLeetCodeSubmitting || isLoadingTemplate}
              >
                {languages?.map((lang: any) => (
                  <option key={lang.id} value={lang.id}>
                    {lang.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Loading Indicator */}
            {isLoadingTemplate && (
              <div className="flex items-center space-x-1 text-xs text-blue-600 dark:text-blue-400">
                <div className="animate-spin w-3 h-3 border border-blue-600 border-t-transparent rounded-full"></div>
                <span>Loading...</span>
              </div>
            )}

            {/* Template Status */}
            {currentTemplate && (
              <div className="text-xs text-green-600 dark:text-green-400">
                ✅ Template loaded
              </div>
            )}
          </div>

          <div className="flex items-center space-x-2">
            {/* Theme Toggle */}
            <button
              onClick={() => setTheme(theme === 'vs-dark' ? 'vs-light' : 'vs-dark')}
              className="p-1.5 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600 rounded transition-colors"
              title={`Switch to ${theme === 'vs-dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'vs-dark' ? <SunIcon className="w-4 h-4" /> : <MoonIcon className="w-4 h-4" />}
            </button>

            {/* Format Button */}
            <button
              onClick={formatCode}
              className="px-2 py-1 text-xs text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
              disabled={isRunning || isSubmitting || isLeetcodeRunning || isLeetcodeSubmitting || isLeetCodeSubmitting || isLoadingTemplate}
              title="Format code"
            >
              Format
            </button>

            {/* Reset Button */}
            <button
              onClick={resetCode}
              className="px-2 py-1 text-xs text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
              disabled={isRunning || isSubmitting || isLeetcodeRunning || isLeetcodeSubmitting || isLeetCodeSubmitting || isLoadingTemplate}
              title="Reset to template"
            >
              <ArrowPathIcon className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Submission Status Bar */}
        {(isLeetCodeSubmitting || submissionStatus) && (
          <div className={`p-2 border-b text-xs ${
            submissionResults?.status === 'ACCEPTED' 
              ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' 
              : submissionResults?.status && submissionResults.status !== 'PENDING' && submissionResults.status !== 'QUEUED'
                ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                : 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span>
                  {submissionResults?.statusInfo?.icon || 
                   (submissionStatus ? getStatusIcon(submissionStatus.status) : '⏳')}
                </span>
                <span className="font-medium">
                  {progressMessage || submissionStatus?.message || 'Processing...'}
                </span>
              </div>
              
              {submissionStatus?.completed && submissionStatus.runtime && (
                <div className="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                  <span>Runtime: {submissionStatus.runtime}ms</span>
                  {submissionStatus.memory && (
                    <span>Memory: {submissionStatus.memory}KB</span>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Monaco Editor */}
        <div className="flex-1 relative min-h-0">
          <MonacoCodeEditor
            value={code}
            onChange={handleCodeChange}
            language={getLanguageForMonaco(selectedLanguage)}
            theme={theme}
            height="100%"
            onMount={handleEditorMount}
            readOnly={isLoadingTemplate}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex-shrink-0 flex items-center justify-between p-3 border-t border-gray-200 dark:border-gray-600">
          <div className="flex items-center space-x-2">
            {/* Run Tests Button */}
            <Button
              onClick={handleSmartTestRun}
              variant="secondary"
              size="sm"
              isLoading={isLeetcodeRunning}
              disabled={!code.trim() || isSubmitting || isRunning || isLeetcodeSubmitting || isLeetCodeSubmitting || isLoadingTemplate || !isAuthenticated}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                !isAuthenticated 
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {isLeetcodeRunning ? (
                <>
                  <div className="animate-spin w-3 h-3 border border-white border-t-transparent rounded-full"></div>
                  Running...
                </>
              ) : (
                <>
                  <BeakerIcon className="w-3 h-3" />
                  {!isAuthenticated ? '🔒 Login' : 'Run Tests'}
                </>
              )}
            </Button>
            
            {/* Quick Run Button */}
            <Button
              onClick={() => handleRunCode(problem.sampleInput)}
              variant="ghost"
              size="sm"
              isLoading={isRunning}
              disabled={!code.trim() || isSubmitting || isLeetcodeRunning || isLeetcodeSubmitting || isLeetCodeSubmitting || isLoadingTemplate || !isAuthenticated}
              className={`flex items-center gap-1.5 px-2 py-1.5 text-xs ${!isAuthenticated ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isRunning ? (
                'Running...'
              ) : (
                <>
                  <PlayIcon className="w-3 h-3" />
                  {!isAuthenticated ? '🔒 Login' : 'Quick Run'}
                </>
              )}
            </Button>
          </div>

          <div className="flex items-center space-x-2">
            {/* Test Status Indicator */}
            {(showLeetcodeResult || showRunResult) && (
              <div className="flex items-center space-x-2">
                {showLeetcodeResult && leetcodeResult && (
                  <div className={`flex items-center space-x-1 px-2 py-1 rounded text-xs ${
                    leetcodeResult.status === 'SUCCESS' || leetcodeResult.status === 'ACCEPTED'
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                      : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                  }`}>
                    <span>
                      {leetcodeResult.status === 'SUCCESS' || leetcodeResult.status === 'ACCEPTED' ? '✅' : '❌'}
                    </span>
                    <span>
                      {leetcodeResult.passedTestCases}/{leetcodeResult.totalTestCases}
                    </span>
                  </div>
                )}
                
                {showRunResult && runResult && (
                  <div className={`flex items-center space-x-1 px-2 py-1 rounded text-xs ${
                    runResult.status === 'SUCCESS'
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                      : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                  }`}>
                    <span>{runResult.status === 'SUCCESS' ? '✅' : '❌'}</span>
                    <span>Quick</span>
                  </div>
                )}
              </div>
            )}

            {/* Submit Buttons */}
            <Button
              onClick={handleLeetCodeSubmit}
              variant="ghost"
              size="sm"
              isLoading={isLeetcodeSubmitting}
              disabled={!code.trim() || isRunning || isLeetcodeRunning || isLeetCodeSubmitting || isLoadingTemplate || !isAuthenticated}
              className={`text-xs text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 ${
                !isAuthenticated ? 'opacity-50 cursor-not-allowed' : ''
              }`}
            >
              {isLeetcodeSubmitting ? 'Submitting...' : !isAuthenticated ? '🔒' : 'Quick Submit'}
            </Button>

            {/* Main Submit Button */}
            <Button
              onClick={handleSmartSubmission}
              size="sm"
              isLoading={isLeetCodeSubmitting}
              disabled={!code.trim() || isRunning || isLeetcodeRunning || isLeetcodeSubmitting || isLoadingTemplate || !isAuthenticated}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium ${
                !isAuthenticated 
                  ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
                  : 'bg-green-600 hover:bg-green-700 text-white'
              }`}
            >
              {isLeetCodeSubmitting ? (
                <>
                  <div className="animate-spin w-3 h-3 border border-white border-t-transparent rounded-full"></div>
                  Submitting...
                </>
              ) : (
                <>
                  <RocketLaunchIcon className="w-3 h-3" />
                  {!isAuthenticated ? '🔒 Login' : 'Submit'}
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Bottom Panel with proper z-index and positioning */}
      {showBottomPanel && (
        <div 
          className="flex-shrink-0 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 relative z-20"
          style={{ height: `${bottomPanelHeight}px` }}
        >
          {/* Bottom Panel Header */}
          <div className="flex items-center justify-between p-2 bg-gray-100 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
            <div className="flex items-center space-x-1">
              {/* Tab Buttons */}
              <button
                onClick={() => setActiveBottomTab('testcase')}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                  activeBottomTab === 'testcase'
                    ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <div className="flex items-center gap-1">
                  <DocumentTextIcon className="w-3 h-3" />
                  Testcase
                </div>
              </button>
              
              <button
                onClick={() => setActiveBottomTab('result')}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                  activeBottomTab === 'result'
                    ? 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-sm'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <div className="flex items-center gap-1">
                  <BeakerIcon className="w-3 h-3" />
                  Result
                  {(showLeetcodeResult || showLeetCodeResults || showRunResult) && (
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                  )}
                </div>
              </button>
            </div>

            <div className="flex items-center space-x-1">
              {/* Resize Handle */}
              <div 
                className="flex items-center cursor-ns-resize px-2 py-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                onMouseDown={(e) => {
                  e.preventDefault();
                  const startY = e.clientY;
                  const startHeight = bottomPanelHeight;
                  
                  const handleMouseMove = (e: MouseEvent) => {
                    const deltaY = startY - e.clientY;
                    const newHeight = Math.max(200, Math.min(600, startHeight + deltaY));
                    setBottomPanelHeight(newHeight);
                  };
                  
                  const handleMouseUp = () => {
                    document.removeEventListener('mousemove', handleMouseMove);
                    document.removeEventListener('mouseup', handleMouseUp);
                    document.body.style.cursor = '';
                    document.body.style.userSelect = '';
                  };
                  
                  document.addEventListener('mousemove', handleMouseMove);
                  document.addEventListener('mouseup', handleMouseUp);
                  document.body.style.cursor = 'ns-resize';
                  document.body.style.userSelect = 'none';
                }}
                title="Drag to resize panel"
              >
                <div className="w-8 h-1 bg-gray-300 dark:bg-gray-600 rounded-full"></div>
              </div>

              {/* Close Button */}
              <button
                onClick={() => setShowBottomPanel(false)}
                className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded"
                title="Hide panel"
              >
                <ChevronDownIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Bottom Panel Content with proper scrolling and detailed test results */}
          <div className="flex-1 overflow-y-auto p-4" style={{ height: `${bottomPanelHeight - 48}px` }}>
            {activeBottomTab === 'testcase' && (
              <div className="space-y-4">
                {/* Sample Testcase */}
                {problem?.sampleInput && problem?.sampleOutput && (
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white">Sample Testcase</h4>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Input:</p>
                        <pre className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 p-3 rounded text-xs font-mono overflow-x-auto">
                          {problem.sampleInput}
                        </pre>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Expected Output:</p>
                        <pre className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 p-3 rounded text-xs font-mono overflow-x-auto">
                          {problem.sampleOutput}
                        </pre>
                      </div>
                    </div>
                  </div>
                )}

                {/* Custom Input */}
                <div>
                  <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Custom Input</h4>
                  <textarea
                    placeholder="Enter your custom test input here..."
                    className="w-full h-20 p-3 text-sm border border-gray-200 dark:border-gray-700 rounded bg-white dark:bg-gray-900 text-gray-900 dark:text-white resize-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    disabled={!isAuthenticated}
                  />
                  {!isAuthenticated && (
                    <p className="text-xs text-amber-600 dark:text-amber-400 mt-1">
                      🔒 Login required to test with custom input
                    </p>
                  )}
                </div>
              </div>
            )}

            {activeBottomTab === 'result' && (
              <div className="space-y-4">
                {/* LeetCode Advanced Results */}
                {showLeetCodeResults && submissionResults && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                        <span>{submissionResults.statusInfo?.icon}</span>
                        Submission Results
                      </h4>
                    </div>

                    {/* Status Summary */}
                    <div className="flex items-center gap-3 text-sm">
                      <span className="font-medium">Status:</span>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColorClass(submissionResults.status)}`}>
                        {submissionResults.status.replace('_', ' ')}
                      </span>
                      {submissionResults.passedTestCases !== undefined && submissionResults.totalTestCases && (
                        <span className="text-gray-600 dark:text-gray-400 text-xs">
                          {submissionResults.passedTestCases}/{submissionResults.totalTestCases} passed
                        </span>
                      )}
                    </div>

                    {/* Performance */}
                    {submissionResults.runtimeMs && (
                      <div className="flex items-center gap-4 text-xs text-gray-600 dark:text-gray-400">
                        <span className="flex items-center gap-1">
                          <ClockIcon className="w-3 h-3" />
                          {submissionResults.runtimeMs}ms
                        </span>
                        {submissionResults.memoryKb && (
                          <span className="flex items-center gap-1">
                            <CpuChipIcon className="w-3 h-3" />
                            {submissionResults.memoryKb}KB
                          </span>
                        )}
                      </div>
                    )}

                    {/* Failed Hidden Test Case */}
                    {submissionResults.failedHiddenTestCase && (
                      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3">
                        <h5 className="font-medium text-red-800 dark:text-red-200 mb-2 text-sm">
                          🔍 Failed Hidden Test Case:
                        </h5>
                        <div className="space-y-2 text-xs">
                          <div>
                            <span className="font-medium">Input:</span>
                            <pre className="mt-1 p-2 bg-gray-100 dark:bg-gray-800 rounded text-xs overflow-x-auto">
                              {submissionResults.failedHiddenTestCase.input}
                            </pre>
                          </div>
                          <div>
                            <span className="font-medium">Expected:</span>
                            <pre className="mt-1 p-2 bg-gray-100 dark:bg-gray-800 rounded text-xs overflow-x-auto">
                              {submissionResults.failedHiddenTestCase.expectedOutput}
                            </pre>
                          </div>
                          <div>
                            <span className="font-medium">Your Output:</span>
                            <pre className="mt-1 p-2 bg-gray-100 dark:bg-gray-800 rounded text-xs overflow-x-auto">
                              {submissionResults.failedHiddenTestCase.actualOutput || 'No output'}
                            </pre>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Enhanced LeetCode Test Results with detailed display */}
             {/* 🔧 ENHANCED: LeetCode Test Results with comprehensive error handling */}
{showLeetcodeResult && leetcodeResult && !showLeetCodeResults && (
  <div className="space-y-4">
    <div className="flex items-center justify-between">
      <h4 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
        🧪 Test Results
        <span className={`px-2 py-1 rounded text-xs font-medium ${
          (leetcodeResult.status === 'SUCCESS' || leetcodeResult.status === 'ACCEPTED') && 
          leetcodeResult.passedTestCases === leetcodeResult.totalTestCases
            ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
            : leetcodeResult.status === 'COMPILE_ERROR'
            ? 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400'
            : leetcodeResult.status === 'ERROR' || leetcodeResult.status === 'RUNTIME_ERROR'
            ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
            : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
        }`}>
          {(leetcodeResult.status === 'ERROR' || leetcodeResult.status === 'COMPILE_ERROR' || 
            leetcodeResult.status === 'RUNTIME_ERROR') 
            ? 'ERROR' 
            : `${leetcodeResult.passedTestCases || 0}/${leetcodeResult.totalTestCases || 0} passed`}
        </span>
      </h4>
    </div>

    {/* 🔧 ENHANCED: Error Status Display */}
    {(leetcodeResult.status === 'ERROR' || leetcodeResult.status === 'COMPILE_ERROR' || 
      leetcodeResult.status === 'RUNTIME_ERROR' || leetcodeResult.compileOutput || leetcodeResult.stderr) && (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
        <h5 className="font-medium text-red-800 dark:text-red-200 mb-3 text-sm flex items-center gap-2">
          {leetcodeResult.status === 'COMPILE_ERROR' && <span>🔴 Compilation Error</span>}
          {leetcodeResult.status === 'RUNTIME_ERROR' && <span>💥 Runtime Error</span>}
          {(leetcodeResult.status === 'ERROR' && !leetcodeResult.compileOutput) && <span>❌ Execution Error</span>}
          {leetcodeResult.compileOutput && !leetcodeResult.status.includes('COMPILE') && <span>🔴 Compilation Error</span>}
        </h5>
        
        {/* Show compilation error */}
        {(leetcodeResult.compileOutput || (leetcodeResult.status === 'COMPILE_ERROR' && leetcodeResult.stderr)) && (
          <div className="mb-3">
            <h6 className="text-xs font-medium text-red-700 dark:text-red-300 mb-2">Compilation Error:</h6>
            <pre className="bg-red-100 dark:bg-red-900/40 p-3 rounded text-xs font-mono overflow-x-auto max-h-40 overflow-y-auto text-red-900 dark:text-red-100 whitespace-pre-wrap">
              {leetcodeResult.compileOutput || 
               (leetcodeResult.status === 'COMPILE_ERROR' ? leetcodeResult.stderr : '') || 
               'Compilation failed - check your syntax'}
            </pre>
          </div>
        )}
        
        {/* Show runtime error */}
        {leetcodeResult.stderr && leetcodeResult.status !== 'COMPILE_ERROR' && !leetcodeResult.compileOutput && (
          <div className="mb-3">
            <h6 className="text-xs font-medium text-red-700 dark:text-red-300 mb-2">Runtime Error:</h6>
            <pre className="bg-red-100 dark:bg-red-900/40 p-3 rounded text-xs font-mono overflow-x-auto max-h-40 overflow-y-auto text-red-900 dark:text-red-100 whitespace-pre-wrap">
              {leetcodeResult.stderr}
            </pre>
          </div>
        )}
        
        {/* Show any available output (partial) */}
        {leetcodeResult.stdout && (leetcodeResult.compileOutput || leetcodeResult.stderr) && (
          <div>
            <h6 className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2">Output before error:</h6>
            <pre className="bg-gray-100 dark:bg-gray-800 p-3 rounded text-xs font-mono overflow-x-auto max-h-32 overflow-y-auto whitespace-pre-wrap">
              {leetcodeResult.stdout}
            </pre>
          </div>
        )}
        
        {/* Show generic message if no specific error details but status indicates error */}
        {!leetcodeResult.compileOutput && !leetcodeResult.stderr && !leetcodeResult.stdout && 
         (leetcodeResult.status === 'ERROR' || leetcodeResult.status === 'RUNTIME_ERROR' || leetcodeResult.status === 'COMPILE_ERROR') && (
          <div className="text-red-800 dark:text-red-200 text-sm">
            {leetcodeResult.message || 
             `${leetcodeResult.status.replace('_', ' ')} occurred during code execution. Please check your code and try again.`}
          </div>
        )}
      </div>
    )}

    {/* Rest of your existing success display logic... */}
    {leetcodeResult.status !== 'ERROR' && leetcodeResult.status !== 'COMPILE_ERROR' && 
     leetcodeResult.status !== 'RUNTIME_ERROR' && !leetcodeResult.compileOutput && (
      <>
        {/* Performance Stats - only show if no errors */}
        {leetcodeResult.runtimeMs && (
          <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
            <span className="flex items-center gap-1">
              <ClockIcon className="w-4 h-4" />
              {leetcodeResult.runtimeMs}ms
            </span>
            {leetcodeResult.memoryKb && (
              <span className="flex items-center gap-1">
                <CpuChipIcon className="w-4 h-4" />
                {leetcodeResult.memoryKb}KB
              </span>
            )}
          </div>
        )}

        {/* Your existing detailed test cases display */}
        {leetcodeResult.testResults && leetcodeResult.testResults.length > 0 && (
          <div className="space-y-3">
            <h5 className="font-medium text-gray-900 dark:text-white text-sm">
              Test Case Details ({leetcodeResult.testResults.length} total)
            </h5>
            
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {leetcodeResult.testResults.map((test, index) => (
                <div key={index} className={`border rounded-lg p-4 ${
                  test.passed 
                    ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20' 
                    : 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20'
                }`}>
                  {/* Your existing test case display logic... */}
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      Test Case {test.caseNumber}
                    </span>
                    <span className={`px-2 py-1 text-xs font-medium rounded ${
                      test.passed 
                        ? 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-200' 
                        : 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-200'
                    }`}>
                      {test.passed ? 'PASSED' : 'FAILED'}
                    </span>
                  </div>
                  
                  <div className="space-y-3 text-sm">
                    {/* Input */}
                    <div>
                      <span className="text-gray-600 dark:text-gray-400 font-medium">Input:</span>
                      <pre className="mt-1 p-2 bg-gray-100 dark:bg-gray-800 rounded text-xs font-mono overflow-x-auto border">
                        {test.input}
                      </pre>
                    </div>
                    
                    {/* Expected Output */}
                    <div>
                      <span className="text-gray-600 dark:text-gray-400 font-medium">Expected:</span>
                      <pre className="mt-1 p-2 bg-green-100 dark:bg-green-900/30 rounded text-xs font-mono overflow-x-auto border border-green-200 dark:border-green-800">
                        {test.expectedOutput}
                      </pre>
                    </div>
                    
                    {/* Actual Output */}
                    <div>
                      <span className="text-gray-600 dark:text-gray-400 font-medium">Your Output:</span>
                      <pre className={`mt-1 p-2 rounded text-xs font-mono overflow-x-auto border ${
                        test.passed 
                          ? 'bg-green-100 dark:bg-green-900/30 border-green-200 dark:border-green-800' 
                          : 'bg-red-100 dark:bg-red-900/30 border-red-200 dark:border-red-800'
                      }`}>
                        {test.actualOutput || 'No output'}
                      </pre>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Status Summary for non-error cases */}
        <div className={`p-3 rounded ${
          leetcodeResult.status === 'SUCCESS' || leetcodeResult.status === 'ACCEPTED'
            ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800'
            : 'bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800'
        }`}>
          <div className="flex items-center justify-between">
            <span className={`text-sm font-medium ${
              leetcodeResult.status === 'SUCCESS' || leetcodeResult.status === 'ACCEPTED'
                ? 'text-green-800 dark:text-green-200'
                : 'text-yellow-800 dark:text-yellow-200'
            }`}>
              Status: {leetcodeResult.status}
            </span>
          </div>
        </div>
      </>
    )}
  </div>
)}


                {/* Quick Run Results */}
                {showRunResult && runResult && !showLeetcodeResult && !showLeetCodeResults && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-semibold text-gray-900 dark:text-white">
                        Quick Run Result
                      </h4>
                    </div>

                    <div className={`p-2 rounded ${
                      runResult.status === 'SUCCESS' 
                        ? 'bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800' 
                        : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800'
                    }`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className={`text-sm font-medium ${
                          runResult.status === 'SUCCESS'
                            ? 'text-green-800 dark:text-green-200'
                            : 'text-red-800 dark:text-red-200'
                        }`}>
                          {runResult.status}
                        </span>
                        {runResult.runtimeMs && (
                          <span className="text-xs text-gray-600 dark:text-gray-400">
                            ⏱️ {runResult.runtimeMs}ms
                          </span>
                        )}
                      </div>
                    </div>

                    {runResult.stdout && (
                      <div>
                        <h5 className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Output:</h5>
                        <pre className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 p-2 rounded text-xs font-mono overflow-x-auto max-h-24">
                          {runResult.stdout}
                        </pre>
                      </div>
                    )}

                    {(runResult.stderr || runResult.compileOutput) && (
                      <div>
                        <h5 className="text-xs font-medium text-red-700 dark:text-red-300 mb-1">
                          {runResult.compileOutput ? 'Compilation Error:' : 'Runtime Error:'}
                        </h5>
                        <pre className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-2 rounded text-xs font-mono overflow-x-auto max-h-24 text-red-800 dark:text-red-200">
                          {runResult.compileOutput || runResult.stderr}
                        </pre>
                      </div>
                    )}
                  </div>
                )}

                {/* No Results */}
                {!showLeetcodeResult && !showLeetCodeResults && !showRunResult && (
                  <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                    <BeakerIcon className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">No test results yet</p>
                    <p className="text-xs mt-1">Click "Run Tests" to see results here</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Show Bottom Panel Button (when hidden) */}
      {!showBottomPanel && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-30">
          <button
            onClick={() => setShowBottomPanel(true)}
            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg shadow-lg text-sm font-medium transition-colors"
          >
            <ChevronUpIcon className="w-4 h-4 inline mr-1" />
            Show Results
          </button>
        </div>
      )}
    </div>
  );

  return (
    <div className="h-screen bg-gray-50 dark:bg-gray-900 flex flex-col relative">
      {/* Professional Header */}
      <div className="flex-shrink-0 h-12 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center px-4">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => navigate('/problems')}
            className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded transition-colors"
          >
            <ChevronLeftIcon className="w-5 h-5" />
          </button>
          <div className="text-sm font-medium text-gray-900 dark:text-white">
            Problem {problem.id}
          </div>
        </div>

        {/* Header Right */}
        <div className="ml-auto flex items-center space-x-2">
          {/* Shortcut Hints */}
          <div className="hidden md:flex items-center space-x-3 text-xs text-gray-500 dark:text-gray-400">
            <div className="flex items-center space-x-1">
              <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs">Ctrl</kbd>
              <span>+</span>
              <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs">Enter</kbd>
              <span>to run</span>
            </div>
            <div className="flex items-center space-x-1">
              <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs">Ctrl</kbd>
              <span>+</span>
              <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs">Shift</kbd>
              <span>+</span>
              <kbd className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-xs">Enter</kbd>
              <span>to submit</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content with proper z-index management */}
      <div className="flex-1 overflow-hidden relative z-10">
        <ResizableSplitPanel
          leftPanel={problemDescriptionPanel}
          rightPanel={codeEditorPanel}
          initialLeftWidth={45}
          minLeftWidth={25}
          maxLeftWidth={75}
        />
      </div>
    </div>
  );
}
