import { api } from './api';

export interface TemplateResponse {
  template: string;
  language: string;
  imports: string;
  problemTitle: string;
  functionName: string;
  returnType: string;
  usesTemplate: boolean;
  success: boolean;
  error?: string;
  parameters?: Array<{
    name: string;
    type: string;
    description?: string;
  }>;
}

export const templateService = {
  /**
   * Get problem template for a specific language
   */
  async getTemplate(problemId: number, languageId: number): Promise<TemplateResponse> {
    try {
      console.log(`🔄 Fetching template for problem ${problemId} with language ${languageId}`);
      
      const response = await api.get(`/problems/${problemId}/template`, {
        params: { languageId }
      });

      console.log('✅ Template fetched successfully:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Error fetching template:', error);
      
      // Try to get problem details for better fallback
      try {
        const problemResponse = await api.get(`/problems/${problemId}`);
        const problem = problemResponse.data;
        
        return {
          template: generateProblemSpecificTemplate(problem, languageId),
          language: getLanguageNameById(languageId),
          imports: getLanguageImports(languageId),
          problemTitle: problem.title || `Problem ${problemId}`,
          functionName: problem.functionName || 'solution',
          returnType: problem.returnType || 'int',
          usesTemplate: true,
          success: false,
          error: 'Using fallback template with problem data',
          parameters: problem.parameters ? JSON.parse(problem.parameters) : []
        };
      } catch (problemError) {
        // Ultimate fallback
        return {
          template: getDefaultTemplate(languageId),
          language: getLanguageNameById(languageId),
          imports: getLanguageImports(languageId),
          problemTitle: `Problem ${problemId}`,
          functionName: 'solution',
          returnType: 'int',
          usesTemplate: true,
          success: false,
          error: error.response?.data?.message || error.message || 'Failed to fetch template'
        };
      }
    }
  },

  /**
   * Generate templates for all problems (Admin only)
   */
  async generateAllTemplates(): Promise<{ message: string }> {
    try {
      const response = await api.post('/problems/generate-all-templates');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to generate templates');
    }
  },

  /**
   * Get default template for a language (static method)
   */
  getDefaultTemplate(languageId: number, problemTitle?: string): string {
    return getDefaultTemplate(languageId, problemTitle);
  }
};

/**
 * Generate problem-specific template using database data
 */
function generateProblemSpecificTemplate(problem: any, languageId: number): string {
  const languageName = getLanguageNameById(languageId);
  const functionName = problem.functionName || 'solution';
  const returnType = problem.returnType || 'int';
  const title = problem.title || 'this problem';
  
  // Parse parameters if available
  let parameters: Array<{name: string, type: string, description?: string}> = [];
  try {
    if (problem.parameters) {
      parameters = JSON.parse(problem.parameters);
    }
  } catch (e) {
    console.warn('Failed to parse parameters:', e);
  }

  // Get function signature from database if available
  const getStoredSignature = (lang: string) => {
    switch (lang) {
      case 'java': return problem.javaSignature;
      case 'python': return problem.pythonSignature;
      case 'cpp': return problem.cppSignature;
      case 'javascript': return problem.javascriptSignature;
      case 'csharp': return problem.csharpSignature;
      default: return null;
    }
  };

  const storedSignature = getStoredSignature(languageName);

  // Generate template based on language
  switch (languageName) {
    case 'java':
      return generateJavaTemplate(functionName, returnType, title, parameters, storedSignature);
    case 'python':
      return generatePythonTemplate(functionName, returnType, title, parameters, storedSignature);
    case 'cpp':
      return generateCppTemplate(functionName, returnType, title, parameters, storedSignature);
    case 'javascript':
      return generateJavaScriptTemplate(functionName, returnType, title, parameters, storedSignature);
    case 'csharp':
      return generateCSharpTemplate(functionName, returnType, title, parameters, storedSignature);
    case 'c':
      return generateCTemplate(functionName, returnType, title, parameters);
    case 'go':
      return generateGoTemplate(functionName, returnType, title, parameters);
    case 'kotlin':
      return generateKotlinTemplate(functionName, returnType, title, parameters);
    default:
      return getDefaultTemplate(languageId, title);
  }
}

/**
 * Generate Java template with proper signature
 */
function generateJavaTemplate(functionName: string, returnType: string, title: string, parameters: any[], storedSignature?: string): string {
  if (storedSignature) {
    return `class Solution {
    ${storedSignature} {
        // TODO: Solve ${title}
        // Write your code here
        ${getDefaultReturnStatement('java', returnType)}
    }
}`;
  }

  const javaReturnType = mapToJavaType(returnType);
  const paramString = parameters.map(p => `${mapToJavaType(p.type)} ${p.name}`).join(', ');
  
  return `class Solution {
    public ${javaReturnType} ${functionName}(${paramString}) {
        // TODO: Solve ${title}
        // Write your code here
        ${getDefaultReturnStatement('java', javaReturnType)}
    }
}`;
}

/**
 * Generate Python template with proper signature
 */
function generatePythonTemplate(functionName: string, returnType: string, title: string, parameters: any[], storedSignature?: string): string {
  if (storedSignature) {
    return `class Solution:
    ${storedSignature}:
        # TODO: Solve ${title}
        # Write your code here
        ${getDefaultReturnStatement('python', returnType)}`;
  }

  const pythonReturnType = mapToPythonType(returnType);
  const paramString = parameters.length > 0 
    ? ', ' + parameters.map(p => `${p.name}: ${mapToPythonType(p.type)}`).join(', ')
    : '';
  
  return `class Solution:
    def ${functionName}(self${paramString}) -> ${pythonReturnType}:
        # TODO: Solve ${title}
        # Write your code here
        ${getDefaultReturnStatement('python', pythonReturnType)}`;
}

/**
 * Generate C++ template with proper signature
 */
function generateCppTemplate(functionName: string, returnType: string, title: string, parameters: any[], storedSignature?: string): string {
  if (storedSignature) {
    return `class Solution {
public:
    ${storedSignature} {
        // TODO: Solve ${title}
        // Write your code here
        ${getDefaultReturnStatement('cpp', returnType)}
    }
};`;
  }

  const cppReturnType = mapToCppType(returnType);
  const paramString = parameters.map(p => `${mapToCppType(p.type)} ${p.name}`).join(', ');
  
  return `class Solution {
public:
    ${cppReturnType} ${functionName}(${paramString}) {
        // TODO: Solve ${title}
        // Write your code here
        ${getDefaultReturnStatement('cpp', cppReturnType)}
    }
};`;
}

/**
 * Generate JavaScript template with proper signature
 */
function generateJavaScriptTemplate(functionName: string, returnType: string, title: string, parameters: any[], storedSignature?: string): string {
  if (storedSignature) {
    return `/**
 * @return {${mapToJsType(returnType)}}
 */
${storedSignature} {
    // TODO: Solve ${title}
    // Write your code here
    ${getDefaultReturnStatement('javascript', returnType)}
}`;
  }

  const paramString = parameters.map(p => p.name).join(', ');
  
  return `/**
 * @return {${mapToJsType(returnType)}}
 */
var ${functionName} = function(${paramString}) {
    // TODO: Solve ${title}
    // Write your code here
    ${getDefaultReturnStatement('javascript', returnType)}
};`;
}

/**
 * Generate C# template with proper signature
 */
function generateCSharpTemplate(functionName: string, returnType: string, title: string, parameters: any[], storedSignature?: string): string {
  if (storedSignature) {
    return `public class Solution {
    ${storedSignature} {
        // TODO: Solve ${title}
        // Write your code here
        ${getDefaultReturnStatement('csharp', returnType)}
    }
}`;
  }

  const csharpReturnType = mapToCSharpType(returnType);
  const paramString = parameters.map(p => `${mapToCSharpType(p.type)} ${p.name}`).join(', ');
  
  return `public class Solution {
    public ${csharpReturnType} ${functionName}(${paramString}) {
        // TODO: Solve ${title}
        // Write your code here
        ${getDefaultReturnStatement('csharp', csharpReturnType)}
    }
}`;
}

/**
 * Generate C template
 */
function generateCTemplate(functionName: string, returnType: string, title: string, parameters: any[]): string {
  const cReturnType = mapToCType(returnType);
  const paramString = parameters.map(p => `${mapToCType(p.type)} ${p.name}`).join(', ');
  
  return `#include <stdio.h>
#include <stdlib.h>

${cReturnType} ${functionName}(${paramString}) {
    // TODO: Solve ${title}
    // Write your code here
    ${getDefaultReturnStatement('c', cReturnType)}
}`;
}

/**
 * Generate Go template
 */
function generateGoTemplate(functionName: string, returnType: string, title: string, parameters: any[]): string {
  const goReturnType = mapToGoType(returnType);
  const paramString = parameters.map(p => `${p.name} ${mapToGoType(p.type)}`).join(', ');
  
  return `func ${functionName}(${paramString}) ${goReturnType} {
    // TODO: Solve ${title}
    // Write your code here
    ${getDefaultReturnStatement('go', goReturnType)}
}`;
}

/**
 * Generate Kotlin template
 */
function generateKotlinTemplate(functionName: string, returnType: string, title: string, parameters: any[]): string {
  const kotlinReturnType = mapToKotlinType(returnType);
  const paramString = parameters.map(p => `${p.name}: ${mapToKotlinType(p.type)}`).join(', ');
  
  return `class Solution {
    fun ${functionName}(${paramString}): ${kotlinReturnType} {
        // TODO: Solve ${title}
        // Write your code here
        ${getDefaultReturnStatement('kotlin', kotlinReturnType)}
    }
}`;
}

/**
 * Type mapping functions
 */
function mapToJavaType(type: string): string {
  switch (type.toLowerCase()) {
    case 'int[]': return 'int[]';
    case 'string[]': return 'String[]';
    case 'list<int>': return 'int[]';
    case 'list<string>': return 'String[]';
    case 'string': return 'String';
    case 'int': return 'int';
    case 'long': return 'long';
    case 'double': return 'double';
    case 'boolean': return 'boolean';
    case 'char': return 'char';
    default: return type;
  }
}

function mapToPythonType(type: string): string {
  switch (type.toLowerCase()) {
    case 'int[]': return 'List[int]';
    case 'string[]': return 'List[str]';
    case 'list<int>': return 'List[int]';
    case 'list<string>': return 'List[str]';
    case 'string': return 'str';
    case 'int': return 'int';
    case 'long': return 'int';
    case 'double': return 'float';
    case 'boolean': return 'bool';
    case 'char': return 'str';
    default: return type;
  }
}

function mapToCppType(type: string): string {
  switch (type.toLowerCase()) {
    case 'int[]': return 'vector<int>&';
    case 'string[]': return 'vector<string>&';
    case 'list<int>': return 'vector<int>&';
    case 'list<string>': return 'vector<string>&';
    case 'string': return 'string';
    case 'int': return 'int';
    case 'long': return 'long long';
    case 'double': return 'double';
    case 'boolean': return 'bool';
    case 'char': return 'char';
    default: return type;
  }
}

function mapToJsType(type: string): string {
  switch (type.toLowerCase()) {
    case 'int[]': return 'number[]';
    case 'string[]': return 'string[]';
    case 'list<int>': return 'number[]';
    case 'list<string>': return 'string[]';
    case 'string': return 'string';
    case 'int': return 'number';
    case 'long': return 'number';
    case 'double': return 'number';
    case 'boolean': return 'boolean';
    case 'char': return 'string';
    default: return 'any';
  }
}

function mapToCSharpType(type: string): string {
  switch (type.toLowerCase()) {
    case 'int[]': return 'int[]';
    case 'string[]': return 'string[]';
    case 'list<int>': return 'int[]';
    case 'list<string>': return 'string[]';
    case 'string': return 'string';
    case 'int': return 'int';
    case 'long': return 'long';
    case 'double': return 'double';
    case 'boolean': return 'bool';
    case 'char': return 'char';
    default: return type;
  }
}

function mapToCType(type: string): string {
  switch (type.toLowerCase()) {
    case 'int[]': return 'int*';
    case 'string[]': return 'char**';
    case 'list<int>': return 'int*';
    case 'list<string>': return 'char**';
    case 'string': return 'char*';
    case 'int': return 'int';
    case 'long': return 'long long';
    case 'double': return 'double';
    case 'boolean': return 'int';
    case 'char': return 'char';
    default: return type;
  }
}

function mapToGoType(type: string): string {
  switch (type.toLowerCase()) {
    case 'int[]': return '[]int';
    case 'string[]': return '[]string';
    case 'list<int>': return '[]int';
    case 'list<string>': return '[]string';
    case 'string': return 'string';
    case 'int': return 'int';
    case 'long': return 'int64';
    case 'double': return 'float64';
    case 'boolean': return 'bool';
    case 'char': return 'rune';
    default: return type;
  }
}

function mapToKotlinType(type: string): string {
  switch (type.toLowerCase()) {
    case 'int[]': return 'IntArray';
    case 'string[]': return 'Array<String>';
    case 'list<int>': return 'IntArray';
    case 'list<string>': return 'Array<String>';
    case 'string': return 'String';
    case 'int': return 'Int';
    case 'long': return 'Long';
    case 'double': return 'Double';
    case 'boolean': return 'Boolean';
    case 'char': return 'Char';
    default: return type;
  }
}

/**
 * Get default return statements for each language
 */
function getDefaultReturnStatement(language: string, returnType: string): string {
  const isVoidOrNull = returnType.toLowerCase().includes('void') || returnType.toLowerCase().includes('null');
  
  if (isVoidOrNull) {
    return language === 'python' ? 'pass' : '';
  }

  switch (language) {
    case 'java':
      if (returnType.includes('[]') || returnType.includes('List')) return 'return new int[0];';
      if (returnType.includes('String')) return 'return "";';
      if (returnType.includes('boolean')) return 'return false;';
      if (returnType.includes('double') || returnType.includes('float')) return 'return 0.0;';
      return 'return 0;';

    case 'python':
      if ('list' in returnType.toLowerCase() || '[]' in returnType) return 'return []';
      if ('str' in returnType.toLowerCase()) return 'return ""';
      if ('bool' in returnType.toLowerCase()) return 'return False';
      if ('float' in returnType.toLowerCase()) return 'return 0.0';
      return 'return 0';

    case 'cpp':
      if (returnType.includes('vector')) return 'return {};';
      if (returnType.includes('string')) return 'return "";';
      if (returnType.includes('bool')) return 'return false;';
      if (returnType.includes('double') || returnType.includes('float')) return 'return 0.0;';
      return 'return 0;';

    case 'javascript':
      if (returnType.includes('[]') || returnType.includes('Array')) return 'return [];';
      if (returnType.includes('string')) return 'return "";';
      if (returnType.includes('boolean')) return 'return false;';
      return 'return 0;';

    case 'csharp':
      if (returnType.includes('[]') || returnType.includes('List')) return 'return new int[0];';
      if (returnType.includes('string')) return 'return "";';
      if (returnType.includes('bool')) return 'return false;';
      if (returnType.includes('double') || returnType.includes('float')) return 'return 0.0;';
      return 'return 0;';

    case 'c':
      if (returnType.includes('*')) return 'return NULL;';
      if (returnType.includes('double') || returnType.includes('float')) return 'return 0.0;';
      return 'return 0;';

    case 'go':
      if (returnType.includes('[]')) return 'return nil';
      if (returnType.includes('string')) return 'return ""';
      if (returnType.includes('bool')) return 'return false';
      if (returnType.includes('float')) return 'return 0.0';
      return 'return 0';

    case 'kotlin':
      if (returnType.includes('Array') || returnType.includes('[]')) return 'return intArrayOf()';
      if (returnType.includes('String')) return 'return ""';
      if (returnType.includes('Boolean')) return 'return false';
      if (returnType.includes('Double') || returnType.includes('Float')) return 'return 0.0';
      return 'return 0';

    default:
      return 'return 0;';
  }
}

/**
 * Get language imports
 */
function getLanguageImports(languageId: number): string {
  const languageName = getLanguageNameById(languageId);
  
  switch (languageName) {
    case 'java':
      return 'import java.util.*;';
    case 'python':
      return 'from typing import List, Optional';
    case 'cpp':
      return '#include <vector>\n#include <algorithm>\n#include <unordered_map>\nusing namespace std;';
    case 'javascript':
      return '';
    case 'csharp':
      return 'using System;\nusing System.Collections.Generic;';
    case 'c':
      return '#include <stdio.h>\n#include <stdlib.h>';
    case 'go':
      return 'import (\n    "fmt"\n)';
    case 'kotlin':
      return '';
    default:
      return '';
  }
}

/**
 * Get default template for a language (fallback)
 */
function getDefaultTemplate(languageId: number, problemTitle?: string): string {
  const languageName = getLanguageNameById(languageId);
  const title = problemTitle || 'this problem';
  
  switch (languageName) {
    case 'java':
      return `class Solution {
    public int solution() {
        // TODO: Solve ${title}
        // Write your code here
        return 0;
    }
}`;

    case 'python':
      return `class Solution:
    def solution(self) -> int:
        # TODO: Solve ${title}
        # Write your code here
        return 0`;

    case 'cpp':
      return `class Solution {
public:
    int solution() {
        // TODO: Solve ${title}
        // Write your code here
        return 0;
    }
};`;

    case 'javascript':
      return `/**
 * @return {number}
 */
var solution = function() {
    // TODO: Solve ${title}
    // Write your code here
    return 0;
};`;

    case 'c':
      return `#include <stdio.h>
#include <stdlib.h>

int solution() {
    // TODO: Solve ${title}
    // Write your code here
    return 0;
}`;

    case 'go':
      return `func solution() int {
    // TODO: Solve ${title}
    // Write your code here
    return 0
}`;

    case 'csharp':
      return `public class Solution {
    public int Solution() {
        // TODO: Solve ${title}
        // Write your code here
        return 0;
    }
}`;

    case 'kotlin':
      return `class Solution {
    fun solution(): Int {
        // TODO: Solve ${title}
        // Write your code here
        return 0
    }
}`;

    default:
      return `// TODO: Solve ${title}
// Write your code here
`;
  }
}

/**
 * Get language name by ID
 */
function getLanguageNameById(languageId: number): string {
  switch (languageId) {
    case 62: return 'java';
    case 71: return 'python';
    case 54: return 'cpp';
    case 63: return 'javascript';
    case 50: return 'c';
    case 60: return 'go';
    case 51: return 'csharp';
    case 78: return 'kotlin';
    default: return 'java';
  }
}

export default templateService;
