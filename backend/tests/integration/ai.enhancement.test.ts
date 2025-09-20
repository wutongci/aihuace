import request from 'supertest';
import { Express } from 'express';

describe('AI Content Enhancement Flow', () => {
  let app: Express;
  let authToken: string;
  let albumId: string;
  let pageId: string;

  beforeAll(async () => {
    app = require('../../src/app').default;

    // Setup test user with VIP for AI credits
    await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: 'aitest@example.com',
        username: 'aitestuser',
        password: 'AITest123!'
      });

    const authResponse = await request(app)
      .post('/api/v1/auth/login')
      .send({
        username: 'aitestuser',
        password: 'AITest123!'
      });

    authToken = authResponse.body.accessToken;

    // Create album with content to enhance
    const albumResponse = await request(app)
      .post('/api/v1/albums')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: 'AI增强测试画册',
        description: '原始描述内容'
      });

    albumId = albumResponse.body.id;

    // Add page with content
    const pageResponse = await request(app)
      .post(`/api/v1/albums/${albumId}/pages`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: '原始标题',
        content: '这是一段需要优化的文字。内容比较简单。',
        orderIndex: 0
      });

    pageId = pageResponse.body.id;
  });

  it('should enhance page content with AI', async () => {
    // Step 1: Request AI enhancement
    const enhanceResponse = await request(app)
      .post('/api/v1/ai/enhance')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        albumId,
        taskType: 'enhance',
        input: {
          pageId,
          enhancementType: 'improve-writing',
          tone: 'professional',
          language: 'zh-CN'
        }
      })
      .expect(200);

    const taskId = enhanceResponse.body.id;
    expect(enhanceResponse.body.status).toBe('pending');

    // Step 2: Wait for processing (in real scenario, this would be async)
    // Simulate checking task status
    let taskStatus = 'pending';
    let attempts = 0;
    let taskResult;

    while (taskStatus !== 'completed' && attempts < 10) {
      await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second

      const statusResponse = await request(app)
        .get(`/api/v1/ai/tasks/${taskId}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      taskStatus = statusResponse.body.status;
      taskResult = statusResponse.body;
      attempts++;
    }

    expect(taskStatus).toBe('completed');
    expect(taskResult.output).toHaveProperty('enhancedContent');

    // Step 3: Apply enhancement to page
    const applyResponse = await request(app)
      .put(`/api/v1/albums/${albumId}/pages/${pageId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        content: taskResult.output.enhancedContent
      })
      .expect(200);

    expect(applyResponse.body.content).toBe(taskResult.output.enhancedContent);
    expect(applyResponse.body.content).not.toBe('这是一段需要优化的文字。内容比较简单。');
  });

  it('should generate new content based on prompt', async () => {
    // Request AI to generate new page content
    const generateResponse = await request(app)
      .post('/api/v1/ai/enhance')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        taskType: 'generate',
        input: {
          prompt: '生成一段关于产品介绍的内容，包含特点和优势',
          maxLength: 300,
          temperature: 0.7,
          format: 'markdown'
        }
      })
      .expect(200);

    expect(generateResponse.body.taskType).toBe('generate');

    // Wait for completion
    const taskId = generateResponse.body.id;
    await new Promise(resolve => setTimeout(resolve, 2000));

    const resultResponse = await request(app)
      .get(`/api/v1/ai/tasks/${taskId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200);

    if (resultResponse.body.status === 'completed') {
      expect(resultResponse.body.output).toHaveProperty('generatedContent');
      expect(resultResponse.body.output.generatedContent.length).toBeGreaterThan(0);

      // Create new page with generated content
      const newPageResponse = await request(app)
        .post(`/api/v1/albums/${albumId}/pages`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: 'AI生成的页面',
          content: resultResponse.body.output.generatedContent,
          orderIndex: 1
        })
        .expect(201);

      expect(newPageResponse.body.content).toBe(resultResponse.body.output.generatedContent);
    }
  });

  it('should optimize multiple images in batch', async () => {
    // Upload test images first
    const imageIds = [];

    // Simulate image uploads
    for (let i = 0; i < 3; i++) {
      const uploadResponse = await request(app)
        .post('/api/v1/media/upload')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('file', Buffer.from(`fake image ${i}`), `test${i}.jpg`)
        .expect(201);

      imageIds.push(uploadResponse.body.id);
    }

    // Request batch optimization
    const optimizeResponse = await request(app)
      .post('/api/v1/ai/enhance')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        albumId,
        taskType: 'optimize',
        input: {
          mediaIds: imageIds,
          optimizationType: 'compress-and-enhance',
          targetQuality: 85,
          targetFormat: 'webp'
        }
      })
      .expect(200);

    expect(optimizeResponse.body.taskType).toBe('optimize');
    expect(optimizeResponse.body.input.mediaIds).toEqual(imageIds);
  });

  it('should track AI credits usage', async () => {
    // Get initial credits
    const initialProfile = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200);

    const initialCredits = initialProfile.body.aiCredits || 0;

    // Perform AI operation
    await request(app)
      .post('/api/v1/ai/enhance')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        taskType: 'enhance',
        input: {
          text: 'Short text to enhance'
        }
      })
      .expect(200);

    // Check credits were deducted
    const updatedProfile = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200);

    const updatedCredits = updatedProfile.body.aiCredits || 0;
    expect(updatedCredits).toBeLessThan(initialCredits);
  });

  it('should handle AI service errors gracefully', async () => {
    // Request with invalid parameters that would cause AI error
    const response = await request(app)
      .post('/api/v1/ai/enhance')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        taskType: 'enhance',
        input: {
          text: '', // Empty text
          enhancementType: 'improve-writing'
        }
      })
      .expect(400);

    expect(response.body.error.code).toBe('INVALID_INPUT');
  });
});