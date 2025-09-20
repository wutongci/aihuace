'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';

const shareSchema = z.object({
  password: z.string().optional(),
  expiry: z.string().optional(),
  maxViews: z.number().min(1).optional().or(z.literal('')),
  allowDownload: z.boolean(),
});

type ShareFormData = z.infer<typeof shareSchema>;

interface ShareDialogProps {
  albumId: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function ShareDialog({ albumId, isOpen, onClose }: ShareDialogProps) {
  const [shareLink, setShareLink] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ShareFormData>({
    resolver: zodResolver(shareSchema),
    defaultValues: {
      allowDownload: false,
    },
  });

  const onSubmit = async (data: ShareFormData) => {
    try {
      setIsCreating(true);
      setError(null);

      const token = localStorage.getItem('accessToken');

      const payload: any = {
        allowDownload: data.allowDownload,
      };

      if (data.password) {
        payload.password = data.password;
      }

      if (data.expiry) {
        payload.expiry = new Date(data.expiry).toISOString();
      }

      if (data.maxViews && data.maxViews !== '') {
        payload.maxViews = Number(data.maxViews);
      }

      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/v1/albums/${albumId}/share`,
        payload,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setShareLink(response.data.shareUrl);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || '创建分享链接失败');
    } finally {
      setIsCreating(false);
    }
  };

  const copyToClipboard = () => {
    if (shareLink) {
      navigator.clipboard.writeText(shareLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity" aria-hidden="true">
          <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
        </div>

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
              分享画册
            </h3>

            {!shareLink ? (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                    访问密码（可选）
                  </label>
                  <input
                    {...register('password')}
                    type="text"
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    placeholder="留空表示无需密码"
                  />
                </div>

                <div>
                  <label htmlFor="expiry" className="block text-sm font-medium text-gray-700">
                    过期时间（可选）
                  </label>
                  <input
                    {...register('expiry')}
                    type="datetime-local"
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="maxViews" className="block text-sm font-medium text-gray-700">
                    最大访问次数（可选）
                  </label>
                  <input
                    {...register('maxViews', { valueAsNumber: true })}
                    type="number"
                    min="1"
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                    placeholder="留空表示不限制"
                  />
                </div>

                <div className="flex items-center">
                  <input
                    {...register('allowDownload')}
                    type="checkbox"
                    className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                  />
                  <label htmlFor="allowDownload" className="ml-2 block text-sm text-gray-900">
                    允许下载
                  </label>
                </div>

                {error && (
                  <div className="rounded-md bg-red-50 p-4">
                    <p className="text-sm text-red-800">{error}</p>
                  </div>
                )}

                <div className="mt-5 sm:mt-6 sm:flex sm:flex-row-reverse">
                  <button
                    type="submit"
                    disabled={isCreating}
                    className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50"
                  >
                    {isCreating ? '创建中...' : '创建链接'}
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:w-auto sm:text-sm"
                  >
                    取消
                  </button>
                </div>
              </form>
            ) : (
              <div>
                <p className="text-sm text-gray-600 mb-4">分享链接已创建成功！</p>

                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={shareLink}
                    readOnly
                    className="flex-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm bg-gray-50"
                  />
                  <button
                    onClick={copyToClipboard}
                    className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    {copied ? '已复制' : '复制'}
                  </button>
                </div>

                <div className="mt-5 sm:mt-6">
                  <button
                    onClick={onClose}
                    className="w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:text-sm"
                  >
                    关闭
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}