import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AlbumEditor } from '@/components/album/AlbumEditor';

global.fetch = jest.fn();

describe('AlbumEditor', () => {
  const mockOnSave = jest.fn();
  const mockOnCancel = jest.fn();

  const mockAlbum = {
    id: '1',
    title: 'Test Album',
    description: 'Test Description',
    templateId: 'template1',
    pages: [
      {
        id: 'page1',
        pageNumber: 1,
        content: { text: 'Page 1 content' },
        mediaFiles: [],
      },
    ],
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({ templates: [] }),
    });
  });

  it('renders album editor with empty state', () => {
    render(<AlbumEditor onSave={mockOnSave} onCancel={mockOnCancel} />);

    expect(screen.getByLabelText(/标题/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/描述/i)).toBeInTheDocument();
    expect(screen.getByText(/选择模板/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /添加页面/i })).toBeInTheDocument();
  });

  it('renders album editor with existing album data', () => {
    render(
      <AlbumEditor
        album={mockAlbum}
        onSave={mockOnSave}
        onCancel={mockOnCancel}
      />
    );

    expect(screen.getByDisplayValue('Test Album')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Test Description')).toBeInTheDocument();
    expect(screen.getByText(/Page 1 content/i)).toBeInTheDocument();
  });

  it('validates required fields', async () => {
    const user = userEvent.setup();
    render(<AlbumEditor onSave={mockOnSave} onCancel={mockOnCancel} />);

    const saveButton = screen.getByRole('button', { name: /保存/i });
    await user.click(saveButton);

    await waitFor(() => {
      expect(screen.getByText(/标题不能为空/i)).toBeInTheDocument();
    });
  });

  it('adds a new page', async () => {
    const user = userEvent.setup();
    render(<AlbumEditor onSave={mockOnSave} onCancel={mockOnCancel} />);

    const addPageButton = screen.getByRole('button', { name: /添加页面/i });
    await user.click(addPageButton);

    expect(screen.getByText(/页面 1/i)).toBeInTheDocument();
  });

  it('deletes a page', async () => {
    const user = userEvent.setup();
    render(
      <AlbumEditor
        album={mockAlbum}
        onSave={mockOnSave}
        onCancel={mockOnCancel}
      />
    );

    const deleteButton = screen.getByRole('button', { name: /删除页面/i });
    await user.click(deleteButton);

    expect(screen.queryByText(/Page 1 content/i)).not.toBeInTheDocument();
  });

  it('reorders pages', async () => {
    const user = userEvent.setup();
    const multiPageAlbum = {
      ...mockAlbum,
      pages: [
        { id: 'page1', pageNumber: 1, content: { text: 'Page 1' }, mediaFiles: [] },
        { id: 'page2', pageNumber: 2, content: { text: 'Page 2' }, mediaFiles: [] },
      ],
    };

    render(
      <AlbumEditor
        album={multiPageAlbum}
        onSave={mockOnSave}
        onCancel={mockOnCancel}
      />
    );

    const moveDownButton = screen.getAllByRole('button', { name: /下移/i })[0];
    await user.click(moveDownButton);

    const pages = screen.getAllByText(/页面 \d/i);
    expect(pages[0]).toHaveTextContent('页面 1');
    expect(pages[1]).toHaveTextContent('页面 2');
  });

  it('saves album with valid data', async () => {
    const user = userEvent.setup();
    render(<AlbumEditor onSave={mockOnSave} onCancel={mockOnCancel} />);

    const titleInput = screen.getByLabelText(/标题/i);
    const descriptionInput = screen.getByLabelText(/描述/i);

    await user.type(titleInput, 'New Album');
    await user.type(descriptionInput, 'Album description');

    const addPageButton = screen.getByRole('button', { name: /添加页面/i });
    await user.click(addPageButton);

    const saveButton = screen.getByRole('button', { name: /保存/i });
    await user.click(saveButton);

    expect(mockOnSave).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'New Album',
        description: 'Album description',
        pages: expect.arrayContaining([
          expect.objectContaining({ pageNumber: 1 })
        ]),
      })
    );
  });

  it('cancels editing', async () => {
    const user = userEvent.setup();
    render(<AlbumEditor onSave={mockOnSave} onCancel={mockOnCancel} />);

    const cancelButton = screen.getByRole('button', { name: /取消/i });
    await user.click(cancelButton);

    expect(mockOnCancel).toHaveBeenCalled();
  });

  it('uploads media to page', async () => {
    const user = userEvent.setup();
    const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' });

    render(
      <AlbumEditor
        album={mockAlbum}
        onSave={mockOnSave}
        onCancel={mockOnCancel}
      />
    );

    const uploadInput = screen.getByLabelText(/上传图片/i);
    await user.upload(uploadInput, file);

    await waitFor(() => {
      expect(screen.getByText(/test.jpg/i)).toBeInTheDocument();
    });
  });

  it('shows loading state while saving', async () => {
    const user = userEvent.setup();
    mockOnSave.mockImplementation(() =>
      new Promise(resolve => setTimeout(resolve, 1000))
    );

    render(<AlbumEditor onSave={mockOnSave} onCancel={mockOnCancel} />);

    await user.type(screen.getByLabelText(/标题/i), 'New Album');

    const saveButton = screen.getByRole('button', { name: /保存/i });
    await user.click(saveButton);

    expect(saveButton).toBeDisabled();
    expect(screen.getByText(/保存中/i)).toBeInTheDocument();
  });
});