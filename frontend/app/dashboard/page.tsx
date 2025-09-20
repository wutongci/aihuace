'use client';

import { useState } from 'react';
import AlbumList from '@/components/album/AlbumList';
import AlbumEditor from '@/components/album/AlbumEditor';
import DocumentUpload from '@/components/upload/DocumentUpload';

export default function DashboardPage() {
  const [showCreateAlbum, setShowCreateAlbum] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  const [editingAlbum, setEditingAlbum] = useState<any>(null);

  const handleAlbumSaved = () => {
    setShowCreateAlbum(false);
    setEditingAlbum(null);
    window.location.reload(); // Simple refresh for demo
  };

  const handleDocumentUploaded = (album: any) => {
    setShowUpload(false);
    alert(`文档已成功转换为画册: ${album.title}`);
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="px-4 py-6 sm:px-0">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900">我的画册</h1>
            <div className="space-x-4">
              <button
                onClick={() => setShowUpload(!showUpload)}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                上传文档
              </button>
              <button
                onClick={() => setShowCreateAlbum(!showCreateAlbum)}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
              >
                创建画册
              </button>
            </div>
          </div>

          {/* Upload Section */}
          {showUpload && (
            <div className="mb-8">
              <DocumentUpload onSuccess={handleDocumentUploaded} />
            </div>
          )}

          {/* Create/Edit Album Section */}
          {(showCreateAlbum || editingAlbum) && (
            <div className="mb-8">
              <AlbumEditor
                albumId={editingAlbum?.id}
                onSave={handleAlbumSaved}
                onCancel={() => {
                  setShowCreateAlbum(false);
                  setEditingAlbum(null);
                }}
              />
            </div>
          )}

          {/* Album List */}
          <AlbumList
            onEdit={(album) => setEditingAlbum(album)}
            onDelete={() => window.location.reload()}
          />
        </div>
      </div>
    </div>
  );
}