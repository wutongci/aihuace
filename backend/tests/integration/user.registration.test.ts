import request from 'supertest';
import { Express } from 'express';

describe('User Registration Flow', () => {
  let app: Express;

  beforeAll(() => {
    app = require('../../src/app').default;
  });

  it('should complete full registration and initial setup flow', async () => {
    // Step 1: Register new user
    const newUser = {
      email: 'integration@example.com',
      username: 'integrationuser',
      password: 'Integration123!',
      nickname: 'Integration Test'
    };

    const registerResponse = await request(app)
      .post('/api/v1/auth/register')
      .send(newUser)
      .expect(201);

    expect(registerResponse.body).toHaveProperty('accessToken');
    const { accessToken } = registerResponse.body;

    // Step 2: Verify user can login
    const loginResponse = await request(app)
      .post('/api/v1/auth/login')
      .send({
        username: newUser.username,
        password: newUser.password
      })
      .expect(200);

    expect(loginResponse.body.user.email).toBe(newUser.email);

    // Step 3: Check user profile
    const profileResponse = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(profileResponse.body).toMatchObject({
      email: newUser.email,
      username: newUser.username,
      nickname: newUser.nickname,
      vipLevel: 'free',
      storageUsed: 0
    });

    // Step 4: Create first album
    const albumResponse = await request(app)
      .post('/api/v1/albums')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        title: '我的第一个画册'
      })
      .expect(201);

    expect(albumResponse.body.userId).toBe(profileResponse.body.id);

    // Step 5: Verify album appears in user's list
    const albumsResponse = await request(app)
      .get('/api/v1/albums')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(albumsResponse.body.items).toHaveLength(1);
    expect(albumsResponse.body.items[0].id).toBe(albumResponse.body.id);
  });

  it('should handle duplicate registration attempts', async () => {
    const user = {
      email: 'duplicate@example.com',
      username: 'duplicateuser',
      password: 'Duplicate123!'
    };

    // First registration
    await request(app)
      .post('/api/v1/auth/register')
      .send(user)
      .expect(201);

    // Duplicate email
    await request(app)
      .post('/api/v1/auth/register')
      .send({
        ...user,
        username: 'different'
      })
      .expect(400);

    // Duplicate username
    await request(app)
      .post('/api/v1/auth/register')
      .send({
        ...user,
        email: 'different@example.com'
      })
      .expect(400);
  });

  it('should enforce storage limits for free users', async () => {
    // Register free user
    const registerResponse = await request(app)
      .post('/api/v1/auth/register')
      .send({
        email: 'freelimit@example.com',
        username: 'freelimituser',
        password: 'FreeLimit123!'
      })
      .expect(201);

    const { accessToken } = registerResponse.body;

    // Check initial storage limit (100MB for free users)
    const profileResponse = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(profileResponse.body.storageLimit).toBe(104857600); // 100MB in bytes
    expect(profileResponse.body.vipLevel).toBe('free');
  });
});