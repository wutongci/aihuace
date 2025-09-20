import request from 'supertest';
import { Express } from 'express';
import path from 'path';
import fs from 'fs';

describe('Document to Album Conversion Flow', () => {
  let app: Express;
  let authToken: string;

  beforeAll(async () => {
    app = require('../../src/app').default;

    // Setup test user
    await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: 'doctest@example.com',
        username: 'doctestuser',
        password: 'DocTest123!'
      });

    const authResponse = await request(app)
      .post('/api/v1/auth/login')
      .send({
        username: 'doctestuser',
        password: 'DocTest123!'
      });

    authToken = authResponse.body.accessToken;
  });

  it('should convert document and create editable album', async () => {
    // Step 1: Upload document for conversion
    const testDocPath = path.join(__dirname, 'sample.docx');
    fs.writeFileSync(testDocPath, Buffer.from('Sample document content'));

    const convertResponse = await request(app)
      .post('/api/v1/documents/convert')
      .set('Authorization', `Bearer ${authToken}`)
      .attach('file', testDocPath)
      .field('templateId', '550e8400-e29b-41d4-a716-446655440000')
      .expect(201);

    const albumId = convertResponse.body.id;
    expect(convertResponse.body).toHaveProperty('pages');

    // Step 2: Verify album was created
    const albumResponse = await request(app)
      .get(`/api/v1/albums/${albumId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200);

    expect(albumResponse.body.id).toBe(albumId);
    expect(albumResponse.body.pages.length).toBeGreaterThan(0);

    // Step 3: Edit album content
    const updateResponse = await request(app)
      .put(`/api/v1/albums/${albumId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: '编辑后的标题',
        description: '添加描述'
      })
      .expect(200);

    expect(updateResponse.body.title).toBe('编辑后的标题');

    // Step 4: Add new page
    const newPageResponse = await request(app)
      .post(`/api/v1/albums/${albumId}/pages`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: '新增页面',
        content: '这是新增的内容',
        orderIndex: albumResponse.body.pages.length
      })
      .expect(201);

    expect(newPageResponse.body.albumId).toBe(albumId);

    // Step 5: Publish album
    const publishResponse = await request(app)
      .put(`/api/v1/albums/${albumId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        status: 'published'
      })
      .expect(200);

    expect(publishResponse.body.status).toBe('published');
    expect(publishResponse.body.publishedAt).toBeDefined();

    // Cleanup
    fs.unlinkSync(testDocPath);
  });

  it('should handle conversion errors gracefully', async () => {
    // Test with corrupted file
    const corruptPath = path.join(__dirname, 'corrupt.docx');
    fs.writeFileSync(corruptPath, Buffer.from('corrupted'));

    const response = await request(app)
      .post('/api/v1/documents/convert')
      .set('Authorization', `Bearer ${authToken}`)
      .attach('file', corruptPath)
      .expect(422); // Unprocessable Entity

    expect(response.body.error.code).toBe('CONVERSION_FAILED');

    fs.unlinkSync(corruptPath);
  });

  it('should preserve document formatting', async () => {
    // Create a document with rich formatting
    const richDocPath = path.join(__dirname, 'rich.docx');
    // In real implementation, this would be a proper Word document
    fs.writeFileSync(richDocPath, Buffer.from('Rich formatted content'));

    const response = await request(app)
      .post('/api/v1/documents/convert')
      .set('Authorization', `Bearer ${authToken}`)
      .attach('file', richDocPath)
      .expect(201);

    // Check that pages contain formatted content
    expect(response.body.pages[0]).toHaveProperty('layout');
    expect(response.body.pages[0]).toHaveProperty('styles');

    fs.unlinkSync(richDocPath);
  });
});