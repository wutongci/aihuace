import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AlbumList } from '@/components/album/AlbumList';

global.fetch = jest.fn();

describe('AlbumList', () => {
  const mockAlbums = [
    {
      id: '1',
      title: 'Album 1',
      description: 'Description 1',
      coverImage: '/images/album1.jpg',
      createdAt: '2024-01-01T00:00:00Z',
      pageCount: 5,
    },
    {
      id: '2',
      title: 'Album 2',
      description: 'Description 2',
      coverImage: '/images/album2.jpg',
      createdAt: '2024-01-02T00:00:00Z',
      pageCount: 10,
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders loading state initially', () => {
    (fetch as jest.Mock).mockImplementation(() =>
      new Promise(() => {}) // Never resolves
    );

    render(<AlbumList />);
    expect(screen.getByText(/加载中/i)).toBeInTheDocument();
  });

  it('renders empty state when no albums', async () => {
    (fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({ albums: [] }),
    });

    render(<AlbumList />);

    await waitFor(() => {
      expect(screen.getByText(/暂无画册/i)).toBeInTheDocument();
      expect(screen.getByText(/创建您的第一个画册/i)).toBeInTheDocument();
    });
  });

  it('renders list of albums', async () => {
    (fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({ albums: mockAlbums }),
    });

    render(<AlbumList />);

    await waitFor(() => {
      expect(screen.getByText('Album 1')).toBeInTheDocument();
      expect(screen.getByText('Album 2')).toBeInTheDocument();
      expect(screen.getByText('Description 1')).toBeInTheDocument();
      expect(screen.getByText('Description 2')).toBeInTheDocument();
    });
  });

  it('handles album click', async () => {
    const user = userEvent.setup();
    const mockOnSelect = jest.fn();

    (fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({ albums: mockAlbums }),
    });

    render(<AlbumList onSelect={mockOnSelect} />);

    await waitFor(() => {
      expect(screen.getByText('Album 1')).toBeInTheDocument();
    });

    await user.click(screen.getByText('Album 1'));
    expect(mockOnSelect).toHaveBeenCalledWith(mockAlbums[0]);
  });

  it('handles album deletion', async () => {
    const user = userEvent.setup();

    (fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ albums: mockAlbums }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ albums: [mockAlbums[1]] }),
      });

    render(<AlbumList />);

    await waitFor(() => {
      expect(screen.getByText('Album 1')).toBeInTheDocument();
    });

    const deleteButtons = screen.getAllByRole('button', { name: /删除/i });
    await user.click(deleteButtons[0]);

    // Confirm deletion
    const confirmButton = screen.getByRole('button', { name: /确认删除/i });
    await user.click(confirmButton);

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith('/api/v1/albums/1', {
        method: 'DELETE',
      });
      expect(screen.queryByText('Album 1')).not.toBeInTheDocument();
      expect(screen.getByText('Album 2')).toBeInTheDocument();
    });
  });

  it('handles error state', async () => {
    (fetch as jest.Mock).mockRejectedValue(new Error('Network error'));

    render(<AlbumList />);

    await waitFor(() => {
      expect(screen.getByText(/加载失败/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /重试/i })).toBeInTheDocument();
    });
  });

  it('retries loading on error', async () => {
    const user = userEvent.setup();

    (fetch as jest.Mock)
      .mockRejectedValueOnce(new Error('Network error'))
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ albums: mockAlbums }),
      });

    render(<AlbumList />);

    await waitFor(() => {
      expect(screen.getByText(/加载失败/i)).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /重试/i }));

    await waitFor(() => {
      expect(screen.getByText('Album 1')).toBeInTheDocument();
    });
  });

  it('filters albums by search', async () => {
    const user = userEvent.setup();

    (fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({ albums: mockAlbums }),
    });

    render(<AlbumList />);

    await waitFor(() => {
      expect(screen.getByText('Album 1')).toBeInTheDocument();
      expect(screen.getByText('Album 2')).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText(/搜索画册/i);
    await user.type(searchInput, 'Album 1');

    expect(screen.getByText('Album 1')).toBeInTheDocument();
    expect(screen.queryByText('Album 2')).not.toBeInTheDocument();
  });

  it('sorts albums by date', async () => {
    const user = userEvent.setup();

    (fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({ albums: mockAlbums }),
    });

    render(<AlbumList />);

    await waitFor(() => {
      expect(screen.getByText('Album 1')).toBeInTheDocument();
    });

    const sortButton = screen.getByRole('button', { name: /排序/i });
    await user.click(sortButton);

    const newestFirstOption = screen.getByText(/最新优先/i);
    await user.click(newestFirstOption);

    const albumTitles = screen.getAllByRole('heading', { level: 3 });
    expect(albumTitles[0]).toHaveTextContent('Album 2');
    expect(albumTitles[1]).toHaveTextContent('Album 1');
  });

  it('displays album metadata correctly', async () => {
    (fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({ albums: mockAlbums }),
    });

    render(<AlbumList />);

    await waitFor(() => {
      expect(screen.getByText(/5 页/i)).toBeInTheDocument();
      expect(screen.getByText(/10 页/i)).toBeInTheDocument();
    });
  });
});