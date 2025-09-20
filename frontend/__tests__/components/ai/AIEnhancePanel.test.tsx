import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AIEnhancePanel } from '@/components/ai/AIEnhancePanel';

global.fetch = jest.fn();

describe('AIEnhancePanel', () => {
  const mockContent = {
    text: 'Original text content',
    images: [
      { id: 'img1', url: '/images/1.jpg', description: 'Image 1' },
    ],
  };

  const mockOnEnhance = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders AI enhance panel', () => {
    render(
      <AIEnhancePanel
        content={mockContent}
        onEnhance={mockOnEnhance}
      />
    );

    expect(screen.getByText(/AI 内容增强/i)).toBeInTheDocument();
    expect(screen.getByText(/文字润色/i)).toBeInTheDocument();
    expect(screen.getByText(/图片优化/i)).toBeInTheDocument();
    expect(screen.getByText(/智能排版/i)).toBeInTheDocument();
  });

  it('enhances text content', async () => {
    const user = userEvent.setup();

    (fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        enhancedText: 'Enhanced and improved text content',
      }),
    });

    render(
      <AIEnhancePanel
        content={mockContent}
        onEnhance={mockOnEnhance}
      />
    );

    const textEnhanceButton = screen.getByRole('button', { name: /文字润色/i });
    await user.click(textEnhanceButton);

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith('/api/v1/ai/enhance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'text',
          content: 'Original text content',
        }),
      });
      expect(mockOnEnhance).toHaveBeenCalledWith({
        text: 'Enhanced and improved text content',
        images: mockContent.images,
      });
    });
  });

  it('enhances images', async () => {
    const user = userEvent.setup();

    (fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        enhancedImages: [
          { id: 'img1', url: '/images/1-enhanced.jpg', description: 'Enhanced Image 1' },
        ],
      }),
    });

    render(
      <AIEnhancePanel
        content={mockContent}
        onEnhance={mockOnEnhance}
      />
    );

    const imageEnhanceButton = screen.getByRole('button', { name: /图片优化/i });
    await user.click(imageEnhanceButton);

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith('/api/v1/ai/enhance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'image',
          images: mockContent.images,
        }),
      });
      expect(mockOnEnhance).toHaveBeenCalledWith({
        text: mockContent.text,
        images: [
          { id: 'img1', url: '/images/1-enhanced.jpg', description: 'Enhanced Image 1' },
        ],
      });
    });
  });

  it('applies smart layout', async () => {
    const user = userEvent.setup();

    (fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        layout: {
          template: 'magazine',
          sections: [
            { type: 'heading', content: 'Title' },
            { type: 'body', content: 'Enhanced content' },
          ],
        },
      }),
    });

    render(
      <AIEnhancePanel
        content={mockContent}
        onEnhance={mockOnEnhance}
      />
    );

    const layoutButton = screen.getByRole('button', { name: /智能排版/i });
    await user.click(layoutButton);

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith('/api/v1/ai/enhance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'layout',
          content: mockContent,
        }),
      });
    });
  });

  it('shows AI suggestions', async () => {
    const user = userEvent.setup();

    (fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        suggestions: [
          '添加更多细节描述',
          '调整段落结构',
          '增加图片说明',
        ],
      }),
    });

    render(
      <AIEnhancePanel
        content={mockContent}
        onEnhance={mockOnEnhance}
      />
    );

    const suggestButton = screen.getByRole('button', { name: /获取建议/i });
    await user.click(suggestButton);

    await waitFor(() => {
      expect(screen.getByText(/添加更多细节描述/i)).toBeInTheDocument();
      expect(screen.getByText(/调整段落结构/i)).toBeInTheDocument();
      expect(screen.getByText(/增加图片说明/i)).toBeInTheDocument();
    });
  });

  it('applies specific suggestion', async () => {
    const user = userEvent.setup();

    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          suggestions: ['添加更多细节描述'],
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          enhancedText: 'Text with more details',
        }),
      });

    render(
      <AIEnhancePanel
        content={mockContent}
        onEnhance={mockOnEnhance}
      />
    );

    await user.click(screen.getByRole('button', { name: /获取建议/i }));

    await waitFor(() => {
      expect(screen.getByText(/添加更多细节描述/i)).toBeInTheDocument();
    });

    const applySuggestionButton = screen.getByRole('button', { name: /应用/i });
    await user.click(applySuggestionButton);

    expect(mockOnEnhance).toHaveBeenCalledWith(
      expect.objectContaining({
        text: 'Text with more details',
      })
    );
  });

  it('shows loading state during enhancement', async () => {
    const user = userEvent.setup();

    (fetch as jest.Mock).mockImplementation(() =>
      new Promise(resolve => setTimeout(() => resolve({
        ok: true,
        json: async () => ({ enhancedText: 'Enhanced' }),
      }), 1000))
    );

    render(
      <AIEnhancePanel
        content={mockContent}
        onEnhance={mockOnEnhance}
      />
    );

    const textEnhanceButton = screen.getByRole('button', { name: /文字润色/i });
    await user.click(textEnhanceButton);

    expect(screen.getByText(/处理中/i)).toBeInTheDocument();
    expect(textEnhanceButton).toBeDisabled();
  });

  it('handles enhancement error', async () => {
    const user = userEvent.setup();

    (fetch as jest.Mock).mockResolvedValue({
      ok: false,
      json: async () => ({ message: 'AI服务暂时不可用' }),
    });

    render(
      <AIEnhancePanel
        content={mockContent}
        onEnhance={mockOnEnhance}
      />
    );

    const textEnhanceButton = screen.getByRole('button', { name: /文字润色/i });
    await user.click(textEnhanceButton);

    await waitFor(() => {
      expect(screen.getByText(/AI服务暂时不可用/i)).toBeInTheDocument();
    });
  });

  it('shows AI credits', () => {
    render(
      <AIEnhancePanel
        content={mockContent}
        onEnhance={mockOnEnhance}
        credits={10}
      />
    );

    expect(screen.getByText(/剩余积分: 10/i)).toBeInTheDocument();
  });

  it('disables enhancement when no credits', () => {
    render(
      <AIEnhancePanel
        content={mockContent}
        onEnhance={mockOnEnhance}
        credits={0}
      />
    );

    expect(screen.getByText(/积分不足/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /文字润色/i })).toBeDisabled();
  });

  it('shows preview before applying', async () => {
    const user = userEvent.setup();

    (fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        preview: true,
        enhancedText: 'Preview of enhanced text',
      }),
    });

    render(
      <AIEnhancePanel
        content={mockContent}
        onEnhance={mockOnEnhance}
      />
    );

    const textEnhanceButton = screen.getByRole('button', { name: /文字润色/i });
    await user.click(textEnhanceButton);

    await waitFor(() => {
      expect(screen.getByText(/预览/i)).toBeInTheDocument();
      expect(screen.getByText('Preview of enhanced text')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /应用更改/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /取消/i })).toBeInTheDocument();
    });
  });

  it('cancels enhancement', async () => {
    const user = userEvent.setup();

    (fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        preview: true,
        enhancedText: 'Preview text',
      }),
    });

    render(
      <AIEnhancePanel
        content={mockContent}
        onEnhance={mockOnEnhance}
      />
    );

    await user.click(screen.getByRole('button', { name: /文字润色/i }));

    await waitFor(() => {
      expect(screen.getByText('Preview text')).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /取消/i }));

    expect(mockOnEnhance).not.toHaveBeenCalled();
    expect(screen.queryByText('Preview text')).not.toBeInTheDocument();
  });
});