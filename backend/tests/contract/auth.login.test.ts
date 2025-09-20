import request from 'supertest';
import { Express } from 'express';

describe('POST /api/v1/auth/login', () => {
  let app: Express;

  beforeAll(() => {
    // App will be initialized when implementation is ready
    app = require('../../src/app').default;
  });

  beforeEach(async () => {
    // Setup: Create a test user for login tests
    await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: 'logintest@example.com',
        username: 'loginuser',
        password: 'Test123456!',
        nickname: 'Login Test User'
      });
  });

  describe('Contract Tests', () => {
    it('should login successfully with valid credentials', async () => {
      const credentials = {
        username: 'loginuser',
        password: 'Test123456!'
      };

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send(credentials)
        .expect(200);

      expect(response.body).toHaveProperty('user');
      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');
      expect(response.body).toHaveProperty('expiresIn');

      expect(response.body.user).toMatchObject({
        username: 'loginuser',
        email: 'logintest@example.com'
      });

      expect(response.body.accessToken).toMatch(/^[\w-]+\.[\w-]+\.[\w-]+$/); // JWT format
    });

    it('should login with email instead of username', async () => {
      const credentials = {
        username: 'logintest@example.com', // Using email in username field
        password: 'Test123456!'
      };

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send(credentials)
        .expect(200);

      expect(response.body.user.username).toBe('loginuser');
    });

    it('should return 401 for incorrect password', async () => {
      const wrongPassword = {
        username: 'loginuser',
        password: 'WrongPassword123!'
      };

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send(wrongPassword)
        .expect(401);

      expect(response.body.error.code).toBe('INVALID_CREDENTIALS');
    });

    it('should return 401 for non-existent user', async () => {
      const nonExistent = {
        username: 'nonexistent',
        password: 'Test123456!'
      };

      const response = await request(app)
        .post('/api/v1/auth/login')
        .send(nonExistent)
        .expect(401);

      expect(response.body.error.code).toBe('INVALID_CREDENTIALS');
    });

    it('should return 400 for missing credentials', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({})
        .expect(400);

      expect(response.body.error.message).toContain('required');
    });

    it('should include user metadata in response', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          username: 'loginuser',
          password: 'Test123456!'
        })
        .expect(200);

      const { user } = response.body;
      expect(user).toHaveProperty('id');
      expect(user).toHaveProperty('vipLevel');
      expect(user).toHaveProperty('storageUsed');
      expect(user).toHaveProperty('storageLimit');
      expect(user).not.toHaveProperty('password');
    });
  });
});