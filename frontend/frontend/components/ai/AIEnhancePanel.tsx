'use client';

import { useState } from 'react';
import axios from 'axios';

interface AIEnhancePanelProps {
  albumId?: string;
  pageId?: string;
  content?: string;
  onComplete?: (result: any) => void;
}

export default function AIEnhancePanel({ albumId, pageId, content, onComplete }: AIEnhancePanelProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [taskId, setTaskId] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<'enhance' | 'generate' | 'optimize'>('enhance');

  const enhanceOptions = [
    { id: 'improve-writing', label: '优化文字', description: '改进文字的清晰度和吸引力' },
    { id: 'fix-grammar', label: '修正语法', description: '修正语法和拼写错误' },
    { id: 'make-concise', label: '精简内容', description: '使内容更加简洁明了' },
    { id: 'expand-content', label: '扩充内容', description: '添加更多细节和说明' },
  ];

  const startEnhancement = async (enhancementType: string) => {
    try {
      setIsProcessing(true);
      setError(null);
      setResult(null);

      const token = localStorage.getItem('accessToken');

      const requestData: any = {
        taskType: selectedType,
        input: {},
      };

      if (selectedType === 'enhance') {
        requestData.input = {
          albumId,
          pageId,
          text: content,
          enhancementType,
          language: 'zh-CN',
        };
      } else if (selectedType === 'generate') {
        requestData.input = {
          prompt: content || '生成一段精彩的内容',
          maxLength: 500,
          temperature: 0.7,
          format: 'markdown',
        };
      }

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/v1/ai/enhance`,
        requestData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setTaskId(response.data.id);

      // Poll for task completion
      pollTaskStatus(response.data.id);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'AI处理失败');
      setIsProcessing(false);
    }
  };

  const pollTaskStatus = async (id: string) => {
    const token = localStorage.getItem('accessToken');
    let attempts = 0;
    const maxAttempts = 30; // 30秒超时

    const poll = setInterval(async () => {
      try {
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/v1/ai/tasks/${id}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (response.data.status === 'COMPLETED') {
          clearInterval(poll);
          setResult(response.data.output);
          setIsProcessing(false);
          if (onComplete) {
            onComplete(response.data.output);
          }
        } else if (response.data.status === 'FAILED') {
          clearInterval(poll);
          setError('AI处理失败');
          setIsProcessing(false);
        }

        attempts++;
        if (attempts >= maxAttempts) {
          clearInterval(poll);
          setError('处理超时');
          setIsProcessing(false);
        }
      } catch (err) {
        clearInterval(poll);
        setError('获取结果失败');
        setIsProcessing(false);
      }
    }, 1000);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h3 className="text-lg font-medium mb-4">AI 增强</h3>

      <div className="mb-6">
        <div className="flex space-x-2 mb-4">
          <button
            onClick={() => setSelectedType('enhance')}
            className={`px-4 py-2 rounded-md text-sm font-medium ${
              selectedType === 'enhance'
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            内容优化
          </button>
          <button
            onClick={() => setSelectedType('generate')}
            className={`px-4 py-2 rounded-md text-sm font-medium ${
              selectedType === 'generate'
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            内容生成
          </button>
          <button
            onClick={() => setSelectedType('optimize')}
            className={`px-4 py-2 rounded-md text-sm font-medium ${
              selectedType === 'optimize'
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            图片优化
          </button>
        </div>

        {selectedType === 'enhance' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {enhanceOptions.map((option) => (
              <button
                key={option.id}
                onClick={() => startEnhancement(option.id)}
                disabled={isProcessing || !content}
                className="text-left p-4 border rounded-lg hover:border-indigo-500 hover:bg-indigo-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <div className="font-medium text-gray-900">{option.label}</div>
                <div className="text-sm text-gray-500 mt-1">{option.description}</div>
              </button>
            ))}
          </div>
        )}

        {selectedType === 'generate' && (
          <div>
            <textarea
              placeholder="输入生成提示词..."
              className="w-full p-3 border rounded-lg focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
              rows={3}
              onChange={(e) => setResult(null)}
            />
            <button
              onClick={() => startEnhancement('generate')}
              disabled={isProcessing}
              className="mt-3 w-full py-2 px-4 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
            >
              开始生成
            </button>
          </div>
        )}
      </div>

      {isProcessing && (
        <div className="flex items-center justify-center py-8">
          <div className="text-center">
            <svg className="animate-spin h-8 w-8 mx-auto text-indigo-600 mb-3" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p className="text-sm text-gray-600">AI 正在处理中...</p>
          </div>
        </div>
      )}

      {result && (
        <div className="mt-4">
          <h4 className="font-medium text-gray-900 mb-2">处理结果：</h4>
          <div className="bg-gray-50 rounded-lg p-4">
            {result.enhancedContent && (
              <div className="prose max-w-none">
                <p>{result.enhancedContent}</p>
              </div>
            )}
            {result.generatedContent && (
              <div className="prose max-w-none">
                <p>{result.generatedContent}</p>
              </div>
            )}
            {result.improvements && (
              <ul className="mt-3 space-y-1">
                {result.improvements.map((improvement: string, index: number) => (
                  <li key={index} className="text-sm text-gray-600">
                    • {improvement}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {error && (
        <div className="mt-4 rounded-md bg-red-50 p-4">
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}
    </div>
  );
}