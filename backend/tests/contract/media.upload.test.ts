import request from 'supertest';
import { Express } from 'express';
import path from 'path';
import fs from 'fs';

describe('POST /api/v1/media/upload', () => {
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
    it('should upload image file successfully', async () => {
      const testImagePath = path.join(__dirname, 'test.jpg');
      // Create a simple test image
      fs.writeFileSync(testImagePath, Buffer.from('fake image data'));

      const response = await request(app)
        .post('/api/v1/media/upload')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('file', testImagePath)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body).toHaveProperty('url');
      expect(response.body).toHaveProperty('cdnUrl');
      expect(response.body).toHaveProperty('originalName', 'test.jpg');
      expect(response.body).toHaveProperty('fileType', 'image');
      expect(response.body).toHaveProperty('fileSize');
      expect(response.body).toHaveProperty('metadata');

      fs.unlinkSync(testImagePath);
    });

    it('should upload video file successfully', async () => {
      const testVideoPath = path.join(__dirname, 'test.mp4');
      fs.writeFileSync(testVideoPath, Buffer.from('fake video data'));

      const response = await request(app)
        .post('/api/v1/media/upload')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('file', testVideoPath)
        .expect(201);

      expect(response.body.fileType).toBe('video');
      expect(response.body.originalName).toBe('test.mp4');

      fs.unlinkSync(testVideoPath);
    });

    it('should upload audio file successfully', async () => {
      const testAudioPath = path.join(__dirname, 'test.mp3');
      fs.writeFileSync(testAudioPath, Buffer.from('fake audio data'));

      const response = await request(app)
        .post('/api/v1/media/upload')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('file', testAudioPath)
        .expect(201);

      expect(response.body.fileType).toBe('audio');

      fs.unlinkSync(testAudioPath);
    });

    it('should return 400 for missing file', async () => {
      const response = await request(app)
        .post('/api/v1/media/upload')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(400);

      expect(response.body.error.message).toContain('file');
    });

    it('should return 400 for unsupported file type', async () => {
      const testFilePath = path.join(__dirname, 'test.exe');
      fs.writeFileSync(testFilePath, Buffer.from('executable content'));

      const response = await request(app)
        .post('/api/v1/media/upload')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('file', testFilePath)
        .expect(400);

      expect(response.body.error.message).toContain('file type');

      fs.unlinkSync(testFilePath);
    });

    it('should return 413 for file exceeding size limit', async () => {
      const testFilePath = path.join(__dirname, 'large.jpg');
      // Create file larger than 100MB limit
      const largeBuffer = Buffer.alloc(101 * 1024 * 1024);
      fs.writeFileSync(testFilePath, largeBuffer);

      const response = await request(app)
        .post('/api/v1/media/upload')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('file', testFilePath)
        .expect(413);

      expect(response.body.error.message).toContain('size');

      fs.unlinkSync(testFilePath);
    });

    it('should track storage usage', async () => {
      const testImagePath = path.join(__dirname, 'storage-test.jpg');
      const fileContent = Buffer.from('test image for storage tracking');
      fs.writeFileSync(testImagePath, fileContent);

      const response = await request(app)
        .post('/api/v1/media/upload')
        .set('Authorization', `Bearer ${authToken}`)
        .attach('file', testImagePath)
        .expect(201);

      expect(response.body.fileSize).toBe(fileContent.length);

      // Check user's storage usage has been updated
      const userResponse = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(userResponse.body.storageUsed).toBeGreaterThan(0);

      fs.unlinkSync(testImagePath);
    });
  });
});