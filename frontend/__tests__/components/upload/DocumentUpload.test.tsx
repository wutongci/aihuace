import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DocumentUpload } from '@/components/upload/DocumentUpload';

global.fetch = jest.fn();

describe('DocumentUpload', () => {
  const mockOnComplete = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders upload area', () => {
    render(<DocumentUpload onComplete={mockOnComplete} />);

    expect(screen.getByText(/拖拽文件到此处/i)).toBeInTheDocument();
    expect(screen.getByText(/或点击选择文件/i)).toBeInTheDocument();
    expect(screen.getByText(/支持 Word、PDF 格式/i)).toBeInTheDocument();
  });

  it('handles file selection', async () => {
    const user = userEvent.setup();
    const file = new File(['test content'], 'test.docx', {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });

    render(<DocumentUpload onComplete={mockOnComplete} />);

    const input = screen.getByLabelText(/选择文件/i);
    await user.upload(input, file);

    expect(screen.getByText('test.docx')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /开始转换/i })).toBeInTheDocument();
  });

  it('validates file type', async () => {
    const user = userEvent.setup();
    const invalidFile = new File(['test'], 'test.txt', { type: 'text/plain' });

    render(<DocumentUpload onComplete={mockOnComplete} />);

    const input = screen.getByLabelText(/选择文件/i);
    await user.upload(input, invalidFile);

    expect(screen.getByText(/不支持的文件格式/i)).toBeInTheDocument();
  });

  it('validates file size', async () => {
    const user = userEvent.setup();
    const largeContent = new Array(51 * 1024 * 1024).fill('a').join(''); // 51MB
    const largeFile = new File([largeContent], 'large.pdf', {
      type: 'application/pdf',
    });

    render(<DocumentUpload onComplete={mockOnComplete} />);

    const input = screen.getByLabelText(/选择文件/i);
    await user.upload(input, largeFile);

    expect(screen.getByText(/文件大小超过50MB限制/i)).toBeInTheDocument();
  });

  it('handles drag and drop', async () => {
    render(<DocumentUpload onComplete={mockOnComplete} />);

    const dropZone = screen.getByTestId('drop-zone');
    const file = new File(['test'], 'test.pdf', { type: 'application/pdf' });

    const dataTransfer = {
      files: [file],
      items: [{ kind: 'file', getAsFile: () => file }],
      types: ['Files'],
    };

    const dragEnterEvent = new DragEvent('dragenter', {
      dataTransfer: dataTransfer as any,
      bubbles: true,
    });
    const dropEvent = new DragEvent('drop', {
      dataTransfer: dataTransfer as any,
      bubbles: true,
    });

    dropZone.dispatchEvent(dragEnterEvent);
    expect(screen.getByTestId('drop-zone')).toHaveClass('drag-over');

    dropZone.dispatchEvent(dropEvent);
    await waitFor(() => {
      expect(screen.getByText('test.pdf')).toBeInTheDocument();
    });
  });

  it('uploads and converts document', async () => {
    const user = userEvent.setup();
    const file = new File(['test'], 'test.docx', {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });

    (fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        albumId: 'album-123',
        pages: 5,
      }),
    });

    render(<DocumentUpload onComplete={mockOnComplete} />);

    const input = screen.getByLabelText(/选择文件/i);
    await user.upload(input, file);

    const convertButton = screen.getByRole('button', { name: /开始转换/i });
    await user.click(convertButton);

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith('/api/v1/documents/convert', {
        method: 'POST',
        body: expect.any(FormData),
      });
      expect(mockOnComplete).toHaveBeenCalledWith({
        success: true,
        albumId: 'album-123',
        pages: 5,
      });
    });
  });

  it('shows progress during conversion', async () => {
    const user = userEvent.setup();
    const file = new File(['test'], 'test.pdf', { type: 'application/pdf' });

    (fetch as jest.Mock).mockImplementation(() =>
      new Promise(resolve => setTimeout(() => resolve({
        ok: true,
        json: async () => ({ success: true }),
      }), 1000))
    );

    render(<DocumentUpload onComplete={mockOnComplete} />);

    const input = screen.getByLabelText(/选择文件/i);
    await user.upload(input, file);

    const convertButton = screen.getByRole('button', { name: /开始转换/i });
    await user.click(convertButton);

    expect(screen.getByText(/转换中/i)).toBeInTheDocument();
    expect(screen.getByRole('progressbar')).toBeInTheDocument();
  });

  it('handles conversion error', async () => {
    const user = userEvent.setup();
    const file = new File(['test'], 'test.pdf', { type: 'application/pdf' });

    (fetch as jest.Mock).mockResolvedValue({
      ok: false,
      json: async () => ({ message: '转换失败，请重试' }),
    });

    render(<DocumentUpload onComplete={mockOnComplete} />);

    const input = screen.getByLabelText(/选择文件/i);
    await user.upload(input, file);

    const convertButton = screen.getByRole('button', { name: /开始转换/i });
    await user.click(convertButton);

    await waitFor(() => {
      expect(screen.getByText(/转换失败，请重试/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /重试/i })).toBeInTheDocument();
    });
  });

  it('allows removing selected file', async () => {
    const user = userEvent.setup();
    const file = new File(['test'], 'test.pdf', { type: 'application/pdf' });

    render(<DocumentUpload onComplete={mockOnComplete} />);

    const input = screen.getByLabelText(/选择文件/i);
    await user.upload(input, file);

    expect(screen.getByText('test.pdf')).toBeInTheDocument();

    const removeButton = screen.getByRole('button', { name: /移除/i });
    await user.click(removeButton);

    expect(screen.queryByText('test.pdf')).not.toBeInTheDocument();
    expect(screen.getByText(/拖拽文件到此处/i)).toBeInTheDocument();
  });

  it('supports multiple file upload', async () => {
    const user = userEvent.setup();
    const files = [
      new File(['test1'], 'doc1.docx', {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      }),
      new File(['test2'], 'doc2.pdf', { type: 'application/pdf' }),
    ];

    render(<DocumentUpload onComplete={mockOnComplete} multiple />);

    const input = screen.getByLabelText(/选择文件/i);
    await user.upload(input, files);

    expect(screen.getByText('doc1.docx')).toBeInTheDocument();
    expect(screen.getByText('doc2.pdf')).toBeInTheDocument();
    expect(screen.getByText(/2 个文件已选择/i)).toBeInTheDocument();
  });
});