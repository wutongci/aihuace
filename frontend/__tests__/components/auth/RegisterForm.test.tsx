import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { RegisterForm } from '@/components/auth/RegisterForm';
import { useRouter } from 'next/navigation';

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}));

global.fetch = jest.fn();

describe('RegisterForm', () => {
  const mockPush = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue({
      push: mockPush,
    });
  });

  it('renders register form with all fields', () => {
    render(<RegisterForm />);

    expect(screen.getByLabelText(/用户名/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/邮箱/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^密码$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/确认密码/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /注册/i })).toBeInTheDocument();
  });

  it('shows validation errors for empty fields', async () => {
    const user = userEvent.setup();
    render(<RegisterForm />);

    const submitButton = screen.getByRole('button', { name: /注册/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/用户名长度至少3位/i)).toBeInTheDocument();
      expect(screen.getByText(/邮箱格式不正确/i)).toBeInTheDocument();
      expect(screen.getByText(/密码长度至少8位/i)).toBeInTheDocument();
    });
  });

  it('shows error when passwords do not match', async () => {
    const user = userEvent.setup();
    render(<RegisterForm />);

    const passwordInput = screen.getByLabelText(/^密码$/i);
    const confirmPasswordInput = screen.getByLabelText(/确认密码/i);

    await user.type(passwordInput, 'Password123');
    await user.type(confirmPasswordInput, 'Password456');

    const submitButton = screen.getByRole('button', { name: /注册/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/两次密码输入不一致/i)).toBeInTheDocument();
    });
  });

  it('validates username format', async () => {
    const user = userEvent.setup();
    render(<RegisterForm />);

    const usernameInput = screen.getByLabelText(/用户名/i);
    await user.type(usernameInput, 'ab'); // Too short

    const submitButton = screen.getByRole('button', { name: /注册/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/用户名长度至少3位/i)).toBeInTheDocument();
    });
  });

  it('validates password strength', async () => {
    const user = userEvent.setup();
    render(<RegisterForm />);

    const passwordInput = screen.getByLabelText(/^密码$/i);
    await user.type(passwordInput, 'weakpass'); // No uppercase or numbers

    const submitButton = screen.getByRole('button', { name: /注册/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/密码必须包含大小写字母和数字/i)).toBeInTheDocument();
    });
  });

  it('submits form with valid data', async () => {
    const user = userEvent.setup();
    (fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    });

    render(<RegisterForm />);

    await user.type(screen.getByLabelText(/用户名/i), 'testuser');
    await user.type(screen.getByLabelText(/邮箱/i), 'test@example.com');
    await user.type(screen.getByLabelText(/^密码$/i), 'Password123');
    await user.type(screen.getByLabelText(/确认密码/i), 'Password123');

    const submitButton = screen.getByRole('button', { name: /注册/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith('/api/v1/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'testuser',
          email: 'test@example.com',
          password: 'Password123',
        }),
      });
      expect(mockPush).toHaveBeenCalledWith('/login');
    });
  });

  it('shows error message on registration failure', async () => {
    const user = userEvent.setup();
    (fetch as jest.Mock).mockResolvedValue({
      ok: false,
      json: async () => ({ message: '用户名已存在' }),
    });

    render(<RegisterForm />);

    await user.type(screen.getByLabelText(/用户名/i), 'existinguser');
    await user.type(screen.getByLabelText(/邮箱/i), 'test@example.com');
    await user.type(screen.getByLabelText(/^密码$/i), 'Password123');
    await user.type(screen.getByLabelText(/确认密码/i), 'Password123');

    const submitButton = screen.getByRole('button', { name: /注册/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/用户名已存在/i)).toBeInTheDocument();
    });
  });

  it('disables submit button while loading', async () => {
    const user = userEvent.setup();
    (fetch as jest.Mock).mockImplementation(() =>
      new Promise(resolve => setTimeout(resolve, 1000))
    );

    render(<RegisterForm />);

    await user.type(screen.getByLabelText(/用户名/i), 'testuser');
    await user.type(screen.getByLabelText(/邮箱/i), 'test@example.com');
    await user.type(screen.getByLabelText(/^密码$/i), 'Password123');
    await user.type(screen.getByLabelText(/确认密码/i), 'Password123');

    const submitButton = screen.getByRole('button', { name: /注册/i });
    await user.click(submitButton);

    expect(submitButton).toBeDisabled();
    expect(screen.getByText(/注册中/i)).toBeInTheDocument();
  });
});