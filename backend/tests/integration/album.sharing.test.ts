import request from 'supertest';
import { Express } from 'express';

describe('Album Sharing Workflow', () => {
  let app: Express;
  let authToken: string;
  let albumId: string;

  beforeAll(async () => {
    app = require('../../src/app').default;

    // Setup test user and album
    await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: 'sharetest@example.com',
        username: 'sharetestuser',
        password: 'ShareTest123!'
      });

    const authResponse = await request(app)
      .post('/api/v1/auth/login')
      .send({
        username: 'sharetestuser',
        password: 'ShareTest123!'
      });

    authToken = authResponse.body.accessToken;

    // Create album to share
    const albumResponse = await request(app)
      .post('/api/v1/albums')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: '分享测试画册',
        description: '用于分享功能测试'
      });

    albumId = albumResponse.body.id;

    // Add some pages
    for (let i = 1; i <= 3; i++) {
      await request(app)
        .post(`/api/v1/albums/${albumId}/pages`)
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          title: `第${i}页`,
          content: `页面${i}的内容`,
          orderIndex: i - 1
        });
    }

    // Publish the album
    await request(app)
      .put(`/api/v1/albums/${albumId}`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({ status: 'published' });
  });

  it('should create and access public share link', async () => {
    // Step 1: Create share link
    const shareResponse = await request(app)
      .post(`/api/v1/albums/${albumId}/share`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        allowDownload: true
      })
      .expect(201);

    expect(shareResponse.body).toHaveProperty('shortCode');
    expect(shareResponse.body).toHaveProperty('shareUrl');
    const { shortCode } = shareResponse.body;

    // Step 2: Access shared album without auth
    const publicResponse = await request(app)
      .get(`/api/v1/share/${shortCode}`)
      .expect(200);

    expect(publicResponse.body.title).toBe('分享测试画册');
    expect(publicResponse.body.pages).toHaveLength(3);

    // Step 3: Verify view count increased
    const shareStatusResponse = await request(app)
      .get(`/api/v1/albums/${albumId}/shares`)
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200);

    const share = shareStatusResponse.body.find((s: any) => s.shortCode === shortCode);
    expect(share.viewCount).toBeGreaterThan(0);
  });

  it('should create password-protected share', async () => {
    // Create protected share
    const shareResponse = await request(app)
      .post(`/api/v1/albums/${albumId}/share`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        password: 'secret123',
        allowDownload: false
      })
      .expect(201);

    const { shortCode } = shareResponse.body;

    // Try to access without password
    await request(app)
      .get(`/api/v1/share/${shortCode}`)
      .expect(401);

    // Access with wrong password
    await request(app)
      .get(`/api/v1/share/${shortCode}`)
      .query({ password: 'wrong' })
      .expect(401);

    // Access with correct password
    const protectedResponse = await request(app)
      .get(`/api/v1/share/${shortCode}`)
      .query({ password: 'secret123' })
      .expect(200);

    expect(protectedResponse.body.title).toBe('分享测试画册');
  });

  it('should enforce expiry and view limits', async () => {
    // Create limited share
    const expiry = new Date();
    expiry.setHours(expiry.getHours() + 1); // Expires in 1 hour

    const shareResponse = await request(app)
      .post(`/api/v1/albums/${albumId}/share`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        expiry: expiry.toISOString(),
        maxViews: 2
      })
      .expect(201);

    const { shortCode } = shareResponse.body;

    // First view - should work
    await request(app)
      .get(`/api/v1/share/${shortCode}`)
      .expect(200);

    // Second view - should work
    await request(app)
      .get(`/api/v1/share/${shortCode}`)
      .expect(200);

    // Third view - should fail (exceeded maxViews)
    await request(app)
      .get(`/api/v1/share/${shortCode}`)
      .expect(403);
  });

  it('should allow downloading when permitted', async () => {
    // Create share with download enabled
    const shareResponse = await request(app)
      .post(`/api/v1/albums/${albumId}/share`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        allowDownload: true
      })
      .expect(201);

    const { shortCode } = shareResponse.body;

    // Download album as PDF
    const downloadResponse = await request(app)
      .get(`/api/v1/share/${shortCode}/download`)
      .query({ format: 'pdf' })
      .expect(200);

    expect(downloadResponse.headers['content-type']).toContain('pdf');
    expect(downloadResponse.headers['content-disposition']).toContain('attachment');
  });

  it('should prevent download when not permitted', async () => {
    // Create share with download disabled
    const shareResponse = await request(app)
      .post(`/api/v1/albums/${albumId}/share`)
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        allowDownload: false
      })
      .expect(201);

    const { shortCode } = shareResponse.body;

    // Try to download - should fail
    await request(app)
      .get(`/api/v1/share/${shortCode}/download`)
      .expect(403);
  });
});