'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import Link from 'next/link';

interface Album {
  id: string;
  title: string;
  description?: string;
  coverImage?: string;
  status: string;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
}

interface AlbumListProps {
  onEdit?: (album: Album) => void;
  onDelete?: (album: Album) => void;
}

export default function AlbumList({ onEdit, onDelete }: AlbumListProps) {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const limit = 12;

  useEffect(() => {
    loadAlbums();
  }, [page]);

  const loadAlbums = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('accessToken');
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/v1/albums`,
        {
          headers: { Authorization: `Bearer ${token}` },
          params: { page, limit },
        }
      );
      setAlbums(response.data.items);
      setTotal(response.data.total);
    } catch (err: any) {
      setError('Failed to load albums');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (album: Album) => {
    if (!confirm(`确定要删除画册"${album.title}"吗？`)) {
      return;
    }

    try {
      const token = localStorage.getItem('accessToken');
      await axios.delete(
        `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api/v1/albums/${album.id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      loadAlbums();
    } catch (err) {
      alert('删除失败');
    }
  };

  if (isLoading) {
    return <div className="text-center py-12">加载中...</div>;
  }

  if (error) {
    return <div className="text-center py-12 text-red-600">{error}</div>;
  }

  if (albums.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 mb-4">还没有创建任何画册</p>
        <Link
          href="/albums/new"
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700"
        >
          创建第一个画册
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {albums.map((album) => (
          <div key={album.id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
            {album.coverImage ? (
              <img
                src={album.coverImage}
                alt={album.title}
                className="w-full h-48 object-cover"
              />
            ) : (
              <div className="w-full h-48 bg-gray-200 flex items-center justify-center">
                <span className="text-gray-400">无封面</span>
              </div>
            )}

            <div className="p-4">
              <h3 className="font-semibold text-lg mb-1 truncate">{album.title}</h3>
              {album.description && (
                <p className="text-gray-600 text-sm mb-2 line-clamp-2">{album.description}</p>
              )}

              <div className="flex items-center justify-between text-sm text-gray-500 mb-3">
                <span>{album.viewCount} 次浏览</span>
                <span className={`px-2 py-1 rounded text-xs ${
                  album.status === 'PUBLISHED' ? 'bg-green-100 text-green-800' :
                  album.status === 'DRAFT' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {album.status === 'PUBLISHED' ? '已发布' :
                   album.status === 'DRAFT' ? '草稿' : '已归档'}
                </span>
              </div>

              <div className="flex space-x-2">
                <Link
                  href={`/albums/${album.id}`}
                  className="flex-1 text-center py-2 px-3 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  查看
                </Link>
                {onEdit && (
                  <button
                    onClick={() => onEdit(album)}
                    className="flex-1 text-center py-2 px-3 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                  >
                    编辑
                  </button>
                )}
                {onDelete && (
                  <button
                    onClick={() => handleDelete(album)}
                    className="py-2 px-3 border border-red-300 rounded-md text-sm font-medium text-red-600 bg-white hover:bg-red-50"
                  >
                    删除
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {total > limit && (
        <div className="mt-8 flex justify-center">
          <nav className="flex space-x-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-2 rounded-md text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 disabled:opacity-50"
            >
              上一页
            </button>
            <span className="px-3 py-2 text-sm text-gray-700">
              第 {page} 页，共 {Math.ceil(total / limit)} 页
            </span>
            <button
              onClick={() => setPage(p => p + 1)}
              disabled={page >= Math.ceil(total / limit)}
              className="px-3 py-2 rounded-md text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 disabled:opacity-50"
            >
              下一页
            </button>
          </nav>
        </div>
      )}
    </div>
  );
}