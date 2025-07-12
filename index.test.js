const request = require('supertest');

const app = require('./index');

describe('API Tests', () => {

  test('GET / should return hello message', async () => {

    const response = await request(app).get('/');

    expect(response.statusCode).toBe(200);

    expect(response.body).toHaveProperty('message');

    expect(response.body.message).toBe('Hello from GitHub Actions CI/CD!');

  });

  test('GET /api/status should return status', async () => {

    const response = await request(app).get('/api/status');

    expect(response.statusCode).toBe(200);

    expect(response.body).toHaveProperty('status');

    expect(response.body.status).toBe('OK');

    expect(response.body).toHaveProperty('timestamp');

  });

});
