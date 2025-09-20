import request from 'supertest';
import { Express } from 'express';

describe('POST /api/v1/ai/enhance', () => {
  let app: Express;
  let authToken: string;
  let albumId: string;

  beforeAll(async () => {
    app = require('../../src/app').default;

    const authResponse = await request(app)
      .post('/api/v1/auth/login')
      .send({
        username: 'testuser',
        password: 'Test123456!'
      });

    authToken = authResponse.body.accessToken;

    // Create a test album
    const albumResponse = await request(app)
      .post('/api/v1/albums')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: 'AI测试画册',
        description: '用于AI增强测试'
      });

    albumId = albumResponse.body.id;
  });

  describe('Contract Tests', () => {
    it('should enhance album content with AI', async () => {
      const enhanceRequest = {
        albumId,
        taskType: 'enhance',
        input: {
          targetPage: 1,
          enhancementType: 'improve-writing',
          language: 'zh-CN'
        }
      };

      const response = await request(app)
        .post('/api/v1/ai/enhance')
        .set('Authorization', `Bearer ${authToken}`)
        .send(enhanceRequest)
        .expect(200);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('taskType', 'enhance');
      expect(response.body).toHaveProperty('status');
      expect(response.body).toHaveProperty('input');
      expect(response.body).toHaveProperty('credits');
      expect(response.body).toHaveProperty('createdAt');

      // Status should be pending or processing initially
      expect(['pending', 'processing']).toContain(response.body.status);
    });

    it('should generate new content with AI', async () => {
      const generateRequest = {
        taskType: 'generate',
        input: {
          prompt: '生成一段关于春天的描述',
          maxLength: 200,
          temperature: 0.7
        }
      };

      const response = await request(app)
        .post('/api/v1/ai/enhance')
        .set('Authorization', `Bearer ${authToken}`)
        .send(generateRequest)
        .expect(200);

      expect(response.body.taskType).toBe('generate');
      expect(response.body.input.prompt).toBe(generateRequest.input.prompt);
    });

    it('should optimize images with AI', async () => {
      const optimizeRequest = {
        albumId,
        taskType: 'optimize',
        input: {
          mediaIds: ['550e8400-e29b-41d4-a716-446655440001'],
          optimizationType: 'enhance-quality',
          targetFormat: 'webp'
        }
      };

      const response = await request(app)
        .post('/api/v1/ai/enhance')
        .set('Authorization', `Bearer ${authToken}`)
        .send(optimizeRequest)
        .expect(200);

      expect(response.body.taskType).toBe('optimize');
    });

    it('should return 400 for invalid task type', async () => {
      const invalidRequest = {
        taskType: 'invalid',
        input: {}
      };

      const response = await request(app)
        .post('/api/v1/ai/enhance')
        .set('Authorization', `Bearer ${authToken}`)
        .send(invalidRequest)
        .expect(400);

      expect(response.body.error.message).toContain('taskType');
    });

    it('should return 400 for missing required fields', async () => {
      const incompleteRequest = {
        taskType: 'enhance'
        // Missing input
      };

      const response = await request(app)
        .post('/api/v1/ai/enhance')
        .set('Authorization', `Bearer ${authToken}`)
        .send(incompleteRequest)
        .expect(400);

      expect(response.body.error.message).toContain('input');
    });

    it('should check AI credits before processing', async () => {
      // Assuming user has limited credits
      const expensiveRequest = {
        taskType: 'generate',
        input: {
          prompt: 'Generate a very long story',
          maxLength: 10000 // Very long, expensive request
        }
      };

      const response = await request(app)
        .post('/api/v1/ai/enhance')
        .set('Authorization', `Bearer ${authToken}`)
        .send(expensiveRequest)
        .expect(402); // Payment Required

      expect(response.body.error.code).toBe('INSUFFICIENT_CREDITS');
    });

    it('should track AI task status', async () => {
      const enhanceResponse = await request(app)
        .post('/api/v1/ai/enhance')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          taskType: 'enhance',
          input: { text: 'Test content' }
        })
        .expect(200);

      const taskId = enhanceResponse.body.id;

      // Check task status
      const statusResponse = await request(app)
        .get(`/api/v1/ai/tasks/${taskId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(statusResponse.body.id).toBe(taskId);
      expect(['pending', 'processing', 'completed', 'failed']).toContain(
        statusResponse.body.status
      );
    });
  });
});