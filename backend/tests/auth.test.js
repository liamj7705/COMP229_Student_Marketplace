const { app, request, registerUser } = require('./helpers');

describe('Auth API (/api/auth)', () => {
  describe('POST /register', () => {
    test('creates a new user and returns a token', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Seemab',
        email: 'seemab@my.centennialcollege.ca',
        password: 'secret123',
      });

      expect(res.status).toBe(201);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.email).toBe('seemab@my.centennialcollege.ca');
      expect(res.body.user.role).toBe('student');
      expect(res.body.user.password).toBeUndefined(); // password is never sent back
    });

    test('rejects a non-Centennial email', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Someone',
        email: 'someone@gmail.com',
        password: 'secret123',
      });

      expect(res.status).toBe(400);
    });

    test('rejects missing fields', async () => {
      const res = await request(app).post('/api/auth/register').send({ email: 'a@my.centennialcollege.ca' });

      expect(res.status).toBe(400);
    });

    test('rejects an email that is already registered', async () => {
      await registerUser();
      const res = await request(app).post('/api/auth/register').send({
        name: 'Copy',
        email: 'student@my.centennialcollege.ca',
        password: 'secret123',
      });

      expect(res.status).toBe(400);
      expect(res.body.message).toMatch(/already registered/i);
    });

    test('does not let a user make themselves admin', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Hacker',
        email: 'hacker@my.centennialcollege.ca',
        password: 'secret123',
        role: 'admin',
      });

      expect(res.status).toBe(201);
      expect(res.body.user.role).toBe('student');
    });
  });

  describe('POST /login', () => {
    test('logs in with the correct password', async () => {
      await registerUser();
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'student@my.centennialcollege.ca', password: 'secret123' });

      expect(res.status).toBe(200);
      expect(res.body.token).toBeDefined();
    });

    test('fails with a wrong password', async () => {
      await registerUser();
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'student@my.centennialcollege.ca', password: 'wrongpass' });

      expect(res.status).toBe(401);
    });

    test('fails for an email that does not exist', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'nobody@my.centennialcollege.ca', password: 'secret123' });

      expect(res.status).toBe(401);
    });
  });

  describe('GET /me', () => {
    test('returns the logged-in user when a token is sent', async () => {
      const { token } = await registerUser();
      const res = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.user.email).toBe('student@my.centennialcollege.ca');
    });

    test('returns 401 without a token', async () => {
      const res = await request(app).get('/api/auth/me');

      expect(res.status).toBe(401);
    });

    test('returns 401 with a fake token', async () => {
      const res = await request(app).get('/api/auth/me').set('Authorization', 'Bearer fake.token.here');

      expect(res.status).toBe(401);
    });
  });
});
