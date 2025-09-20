import request from 'supertest';
import { Express } from 'express';

describe('POST /api/v1/auth/register', () => {
  let app: Express;

  beforeAll(() => {
    // App will be initialized when implementation is ready
    // For now, this will fail as expected in TDD
    app = require('../../src/app').default;
  });

  describe('Contract Tests', () => {
    it('should register a new user with valid data', async () => {
      const newUser = {
        email: 'test@example.com',
        username: 'testuser',
        password: 'Test123456!',
        nickname: 'Test User'
      };

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(newUser)
        .expect(201);

      expect(response.body).toHaveProperty('user');
      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');
      expect(response.body).toHaveProperty('expiresIn');

      expect(response.body.user).toMatchObject({
        email: newUser.email,
        username: newUser.username,
        nickname: newUser.nickname,
        vipLevel: 'free'
      });

      expect(response.body.user).not.toHaveProperty('password');
    });

    it('should return 400 for invalid email format', async () => {
      const invalidUser = {
        email: 'invalid-email',
        username: 'testuser2',
        password: 'Test123456!'
      };

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(invalidUser)
        .expect(400);

      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toHaveProperty('code');
      expect(response.body.error).toHaveProperty('message');
    });

    it('should return 400 for weak password', async () => {
      const weakPassword = {
        email: 'test3@example.com',
        username: 'testuser3',
        password: '123456'
      };

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(weakPassword)
        .expect(400);

      expect(response.body.error.message).toContain('password');
    });

    it('should return 400 for duplicate email', async () => {
      const user1 = {
        email: 'duplicate@example.com',
        username: 'user1',
        password: 'Test123456!'
      };

      // First registration should succeed
      await request(app)
        .post('/api/v1/auth/register')
        .send(user1)
        .expect(201);

      // Second registration with same email should fail
      const user2 = {
        email: 'duplicate@example.com',
        username: 'user2',
        password: 'Test123456!'
      };

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(user2)
        .expect(400);

      expect(response.body.error.message).toContain('email');
    });

    it('should return 400 for missing required fields', async () => {
      const incompleteUser = {
        email: 'test@example.com'
        // Missing username and password
      };

      const response = await request(app)
        .post('/api/v1/auth/register')
        .send(incompleteUser)
        .expect(400);

      expect(response.body.error.message).toContain('required');
    });
  });
});