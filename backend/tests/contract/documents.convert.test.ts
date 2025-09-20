import request from 'supertest';
import { Express } from 'express';
import path from 'path';
import fs from 'fs';

describe('POST /api/v1/documents/convert', () => {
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
  });

  describe('Contract Tests', () => {
    it('should convert Word document to album', async () => {
      // Create test Word file
      const testFilePath = path.join(__dirname, 'test.docx');
      fs.writeFileSync(testFilePath, Buffer.from('Test Word content'));

      const response = await request(app)
        .post('/api/v1/documents/convert')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('file', testFilePath)
        .field('templateId', '550e8400-e29b-41d4-a716-446655440000')
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('title');
      expect(response.body).toHaveProperty('status');
      expect(response.body.status).toBe('draft');

      // Cleanup
      fs.unlinkSync(testFilePath);
    });

    it('should convert PDF document to album', async () => {
      const testFilePath = path.join(__dirname, 'test.pdf');
      fs.writeFileSync(testFilePath, Buffer.from('Test PDF content'));

      const response = await request(app)
        .post('/api/v1/documents/convert')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('file', testFilePath)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('pages');
      expect(Array.isArray(response.body.pages)).toBe(true);

      fs.unlinkSync(testFilePath);
    });

    it('should return 400 for unsupported file type', async () => {
      const testFilePath = path.join(__dirname, 'test.txt');
      fs.writeFileSync(testFilePath, 'Plain text content');

      const response = await request(app)
        .post('/api/v1/documents/convert')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('file', testFilePath)
        .expect(400);

      expect(response.body.error.message).toContain('file type');

      fs.unlinkSync(testFilePath);
    });

    it('should return 400 for missing file', async () => {
      const response = await request(app)
        .post('/api/v1/documents/convert')
        .set('Authorization', `Bearer ${authToken}`)
        .field('templateId', '550e8400-e29b-41d4-a716-446655440000')
        .expect(400);

      expect(response.body.error.message).toContain('file');
    });

    it('should return 400 for file exceeding size limit', async () => {
      const testFilePath = path.join(__dirname, 'large.docx');
      // Create a file larger than 10MB
      const largeBuffer = Buffer.alloc(11 * 1024 * 1024);
      fs.writeFileSync(testFilePath, largeBuffer);

      const response = await request(app)
        .post('/api/v1/documents/convert')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('file', testFilePath)
        .expect(400);

      expect(response.body.error.message).toContain('size');

      fs.unlinkSync(testFilePath);
    });

    it('should apply template if provided', async () => {
      const testFilePath = path.join(__dirname, 'template-test.docx');
      fs.writeFileSync(testFilePath, Buffer.from('Test content'));

      const templateId = '550e8400-e29b-41d4-a716-446655440000';
      const response = await request(app)
        .post('/api/v1/documents/convert')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('file', testFilePath)
        .field('templateId', templateId)
        .expect(201);

      expect(response.body.templateId).toBe(templateId);

      fs.unlinkSync(testFilePath);
    });
  });
});