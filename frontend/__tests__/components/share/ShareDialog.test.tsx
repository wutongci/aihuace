import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ShareDialog } from '@/components/share/ShareDialog';

global.fetch = jest.fn();

// Mock navigator.clipboard
Object.assign(navigator, {
  clipboard: {
    writeText: jest.fn(),
  },
});

describe('ShareDialog', () => {
  const mockAlbum = {
    id: 'album-123',
    title: 'Test Album',
  };

  const mockOnClose = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders share dialog', () => {
    render(
      <ShareDialog
        isOpen={true}
        album={mockAlbum}
        onClose={mockOnClose}
      />
    );

    expect(screen.getByText(/分享画册/i)).toBeInTheDocument();
    expect(screen.getByText('Test Album')).toBeInTheDocument();
  });

  it('does not render when closed', () => {
    render(
      <ShareDialog
        isOpen={false}
        album={mockAlbum}
        onClose={mockOnClose}
      />
    );

    expect(screen.queryByText(/分享画册/i)).not.toBeInTheDocument();
  });

  it('generates share link', async () => {
    const user = userEvent.setup();

    (fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        shareUrl: 'https://example.com/share/abc123',
        shareCode: 'abc123',
      }),
    });

    render(
      <ShareDialog
        isOpen={true}
        album={mockAlbum}
        onClose={mockOnClose}
      />
    );

    const generateButton = screen.getByRole('button', { name: /生成分享链接/i });
    await user.click(generateButton);

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith('/api/v1/share/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          albumId: 'album-123',
          expiresInDays: 7,
          requirePassword: false,
        }),
      });
      expect(screen.getByDisplayValue('https://example.com/share/abc123')).toBeInTheDocument();
    });
  });

  it('copies share link to clipboard', async () => {
    const user = userEvent.setup();

    (fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        shareUrl: 'https://example.com/share/abc123',
      }),
    });

    render(
      <ShareDialog
        isOpen={true}
        album={mockAlbum}
        onClose={mockOnClose}
      />
    );

    await user.click(screen.getByRole('button', { name: /生成分享链接/i }));

    await waitFor(() => {
      expect(screen.getByDisplayValue('https://example.com/share/abc123')).toBeInTheDocument();
    });

    const copyButton = screen.getByRole('button', { name: /复制链接/i });
    await user.click(copyButton);

    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('https://example.com/share/abc123');
    expect(screen.getByText(/已复制到剪贴板/i)).toBeInTheDocument();
  });

  it('sets expiration time', async () => {
    const user = userEvent.setup();

    render(
      <ShareDialog
        isOpen={true}
        album={mockAlbum}
        onClose={mockOnClose}
      />
    );

    const expirationSelect = screen.getByLabelText(/有效期/i);
    await user.selectOptions(expirationSelect, '30');

    const generateButton = screen.getByRole('button', { name: /生成分享链接/i });
    await user.click(generateButton);

    expect(fetch).toHaveBeenCalledWith('/api/v1/share/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        albumId: 'album-123',
        expiresInDays: 30,
        requirePassword: false,
      }),
    });
  });

  it('enables password protection', async () => {
    const user = userEvent.setup();

    (fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        shareUrl: 'https://example.com/share/abc123',
        password: 'secret123',
      }),
    });

    render(
      <ShareDialog
        isOpen={true}
        album={mockAlbum}
        onClose={mockOnClose}
      />
    );

    const passwordCheckbox = screen.getByLabelText(/需要密码/i);
    await user.click(passwordCheckbox);

    const passwordInput = screen.getByLabelText(/访问密码/i);
    await user.type(passwordInput, 'mypassword');

    const generateButton = screen.getByRole('button', { name: /生成分享链接/i });
    await user.click(generateButton);

    expect(fetch).toHaveBeenCalledWith('/api/v1/share/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        albumId: 'album-123',
        expiresInDays: 7,
        requirePassword: true,
        password: 'mypassword',
      }),
    });

    await waitFor(() => {
      expect(screen.getByText(/密码: mypassword/i)).toBeInTheDocument();
    });
  });

  it('generates QR code', async () => {
    (fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        shareUrl: 'https://example.com/share/abc123',
      }),
    });

    render(
      <ShareDialog
        isOpen={true}
        album={mockAlbum}
        onClose={mockOnClose}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: /生成分享链接/i }));

    await waitFor(() => {
      expect(screen.getByTestId('qr-code')).toBeInTheDocument();
    });
  });

  it('handles share creation error', async () => {
    (fetch as jest.Mock).mockResolvedValue({
      ok: false,
      json: async () => ({ message: '生成分享链接失败' }),
    });

    render(
      <ShareDialog
        isOpen={true}
        album={mockAlbum}
        onClose={mockOnClose}
      />
    );

    await userEvent.click(screen.getByRole('button', { name: /生成分享链接/i }));

    await waitFor(() => {
      expect(screen.getByText(/生成分享链接失败/i)).toBeInTheDocument();
    });
  });

  it('closes dialog', async () => {
    const user = userEvent.setup();

    render(
      <ShareDialog
        isOpen={true}
        album={mockAlbum}
        onClose={mockOnClose}
      />
    );

    const closeButton = screen.getByRole('button', { name: /关闭/i });
    await user.click(closeButton);

    expect(mockOnClose).toHaveBeenCalled();
  });

  it('revokes share link', async () => {
    const user = userEvent.setup();

    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          shareUrl: 'https://example.com/share/abc123',
          shareId: 'share-123',
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
      });

    render(
      <ShareDialog
        isOpen={true}
        album={mockAlbum}
        onClose={mockOnClose}
      />
    );

    await user.click(screen.getByRole('button', { name: /生成分享链接/i }));

    await waitFor(() => {
      expect(screen.getByDisplayValue('https://example.com/share/abc123')).toBeInTheDocument();
    });

    const revokeButton = screen.getByRole('button', { name: /撤销分享/i });
    await user.click(revokeButton);

    expect(fetch).toHaveBeenCalledWith('/api/v1/share/share-123', {
      method: 'DELETE',
    });

    await waitFor(() => {
      expect(screen.getByText(/分享已撤销/i)).toBeInTheDocument();
    });
  });
});