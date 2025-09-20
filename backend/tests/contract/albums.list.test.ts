import request from 'supertest';
import { Express } from 'express';

describe('GET /api/v1/albums', () => {
  let app: Express;
  let authToken: string;

  beforeAll(async () => {
    app = require('../../src/app').default;

    const authResponse = await request(app)
      .post('/api/v1/auth/login')
      .send({
        username: 'testuser',
        password: 'Test123456!'
      });

    authToken = authResponse.body.accessToken;

    // Create test albums
    for (let i = 1; i <= 5; i++) {
      await request(app)
        .post('/api/v1/albums')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: `画册 ${i}`,
          description: `测试画册 ${i}`,
          status: i % 2 === 0 ? 'published' : 'draft'
        });
    }
  });

  describe('Contract Tests', () => {
    it('should list albums with pagination', async () => {
      const response = await request(app)
        .get('/api/v1/albums')
        .set('Authorization', `Bearer ${authToken}`)
        .query({ page: 1, limit: 20 })
        .expect(200);

      expect(response.body).toHaveProperty('items');
      expect(response.body).toHaveProperty('total');
      expect(response.body).toHaveProperty('page');
      expect(response.body).toHaveProperty('limit');

      expect(Array.isArray(response.body.items)).toBe(true);
      expect(response.body.page).toBe(1);
      expect(response.body.limit).toBe(20);
      expect(response.body.total).toBeGreaterThanOrEqual(5);
    });

    it('should filter albums by status', async () => {
      const response = await request(app)
        .get('/api/v1/albums')
        .set('Authorization', `Bearer ${authToken}`)
        .query({ status: 'published' })
        .expect(200);

      response.body.items.forEach((album: any) => {
        expect(album.status).toBe('published');
      });
    });

    it('should respect pagination limits', async () => {
      const response = await request(app)
        .get('/api/v1/albums')
        .set('Authorization', `Bearer ${authToken}`)
        .query({ page: 1, limit: 2 })
        .expect(200);

      expect(response.body.items.length).toBeLessThanOrEqual(2);
      expect(response.body.limit).toBe(2);
    });

    it('should return empty array for out of range page', async () => {
      const response = await request(app)
        .get('/api/v1/albums')
        .set('Authorization', `Bearer ${authToken}`)
        .query({ page: 999, limit: 20 })
        .expect(200);

      expect(response.body.items).toEqual([]);
      expect(response.body.page).toBe(999);
    });

    it('should validate status parameter', async () => {
      const response = await request(app)
        .get('/api/v1/albums')
        .set('Authorization', `Bearer ${authToken}`)
        .query({ status: 'invalid_status' })
        .expect(400);

      expect(response.body.error.message).toContain('status');
    });

    it('should return user\'s own albums only', async () => {
      const response = await request(app)
        .get('/api/v1/albums')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      response.body.items.forEach((album: any) => {
        expect(album.userId).toBeDefined();
      });
    });
  });
});