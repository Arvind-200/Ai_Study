/**
 * Backend API Test Suite
 * Tests all API endpoints for AI Study Assistant
 * 
 * Run with: npm test (requires jest)
 */

const request = require('supertest');
const app = require('../src/app');

describe('Auth Endpoints', () => {
  describe('POST /api/auth/register', () => {
    it('should register a new user', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test User',
          email: 'test@example.com',
          password: 'password123'
        });
      expect(res.statusCode).toBe(201);
      expect(res.body).toHaveProperty('token');
      expect(res.body).toHaveProperty('name', 'Test User');
    });

    it('should reject duplicate email', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Test User 2',
          email: 'test@example.com',
          password: 'password123'
        });
      expect(res.statusCode).toBe(400);
    });
  });

  describe('POST /api/auth/login', () => {
    it('should login with valid credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'password123'
        });
      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('token');
    });

    it('should reject invalid credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'test@example.com',
          password: 'wrongpassword'
        });
      expect(res.statusCode).toBe(401);
    });
  });
});

describe('Protected Endpoints', () => {
  let token;

  beforeAll(async () => {
    // Login to get token
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@example.com', password: 'password123' });
    token = res.body.token;
  });

  describe('GET /api/auth/profile', () => {
    it('should return user profile with valid token', async () => {
      const res = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${token}`);
      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('email');
    });

    it('should reject without token', async () => {
      const res = await request(app).get('/api/auth/profile');
      expect(res.statusCode).toBe(401);
    });
  });

  describe('Notes CRUD', () => {
    let noteId;

    it('should create a note', async () => {
      const res = await request(app)
        .post('/api/notes')
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Test Note', content: 'This is a test note' });
      expect(res.statusCode).toBe(201);
      expect(res.body).toHaveProperty('title', 'Test Note');
      noteId = res.body._id;
    });

    it('should get all notes', async () => {
      const res = await request(app)
        .get('/api/notes')
        .set('Authorization', `Bearer ${token}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.notes).toBeInstanceOf(Array);
    });

    it('should get a single note', async () => {
      const res = await request(app)
        .get(`/api/notes/${noteId}`)
        .set('Authorization', `Bearer ${token}`);
      expect(res.statusCode).toBe(200);
      expect(res.body._id).toBe(noteId);
    });

    it('should update a note', async () => {
      const res = await request(app)
        .put(`/api/notes/${noteId}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ title: 'Updated Note' });
      expect(res.statusCode).toBe(200);
      expect(res.body.title).toBe('Updated Note');
    });

    it('should delete a note', async () => {
      const res = await request(app)
        .delete(`/api/notes/${noteId}`)
        .set('Authorization', `Bearer ${token}`);
      expect(res.statusCode).toBe(200);
    });
  });

  describe('AI Endpoints', () => {
    let chatId;

    it('should create a chat', async () => {
      const res = await request(app)
        .post('/api/chats')
        .set('Authorization', `Bearer ${token}`);
      expect(res.statusCode).toBe(201);
      chatId = res.body._id;
    });

    it('should send a message to AI chat', async () => {
      const res = await request(app)
        .post(`/api/chats/${chatId}/message`)
        .set('Authorization', `Bearer ${token}`)
        .send({ message: 'What is JavaScript?' });
      // Note: This test requires Gemini API key to be set
      expect(res.statusCode).toBe(200);
    });
  });
});
