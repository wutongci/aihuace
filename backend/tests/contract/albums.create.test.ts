import request from 'supertest';
import { Express } from 'express';

describe('POST /api/v1/albums', () => {
  let app: Express;
  let authToken: string;

  beforeAll(async () => {
    app = require('../../src/app').default;

    // Get auth token
    const authResponse = await request(app)
      .post('/api/v1/auth/login')
      .send({
        username: 'testuser',
        password: 'Test123456!'
      });

    authToken = authResponse.body.accessToken;
  });

  describe('Contract Tests', () => {
    it('should create a new album with valid data', async () => {
      const newAlbum = {
        title: '我的画册',
        description: '这是一个测试画册',
        templateId: '550e8400-e29b-41d4-a716-446655440000',
        settings: {
          theme: 'modern',
          autoPlay: false
        }
      };

      const response = await request(app)
        .post('/api/v1/albums')
        .set('Authorization', `Bearer ${authToken}`)
        .send(newAlbum)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toMatchObject({
        title: newAlbum.title,
        description: newAlbum.description,
        templateId: newAlbum.templateId,
        status: 'draft',
        viewCount: 0
      });
      expect(response.body).toHaveProperty('createdAt');
      expect(response.body).toHaveProperty('updatedAt');
    });

    it('should create album with minimal data', async () => {
      const minimalAlbum = {
        title: '简单画册'
      };

      const response = await request(app)
        .post('/api/v1/albums')
        .set('Authorization', `Bearer ${authToken}`)
        .send(minimalAlbum)
        .expect(201);

      expect(response.body.title).toBe(minimalAlbum.title);
      expect(response.body.status).toBe('draft');
      expect(response.body.settings).toEqual({});
    });

    it('should return 400 for missing title', async () => {
      const noTitle = {
        description: '没有标题的画册'
      };

      const response = await request(app)
        .post('/api/v1/albums')
        .set('Authorization', `Bearer ${authToken}`)
        .send(noTitle)
        .expect(400);

      expect(response.body.error.message).toContain('title');
    });

    it('should return 401 without authentication', async () => {
      const album = {
        title: '未授权画册'
      };

      await request(app)
        .post('/api/v1/albums')
        .send(album)
        .expect(401);
    });

    it('should validate title length', async () => {
      const longTitle = {
        title: 'a'.repeat(201) // Exceeds 200 char limit
      };

      const response = await request(app)
        .post('/api/v1/albums')
        .set('Authorization', `Bearer ${authToken}`)
        .send(longTitle)
        .expect(400);

      expect(response.body.error.message).toContain('title');
    });
  });
});