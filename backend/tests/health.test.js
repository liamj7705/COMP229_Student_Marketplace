const { app, request } = require('./helpers');

describe('Health check (GET /api/health)', () => {
  test('returns the welcome message and API version', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('running');
    expect(res.body.message).toMatch(/ColtCart API/);
    expect(res.body.version).toBe('1.2.0');
  });

  test('returns 404 for a route that does not exist', async () => {
    const res = await request(app).get('/api/does-not-exist');

    expect(res.status).toBe(404);
  });
});
