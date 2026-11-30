const { app, request, registerUser, registerAdmin } = require('./helpers');

describe('User API (/api/users)', () => {
  test('admin can get the list of all users', async () => {
    await registerUser();
    const admin = await registerAdmin();

    const res = await request(app).get('/api/users').set('Authorization', `Bearer ${admin.token}`);

    expect(res.status).toBe(200);
    expect(res.body.length).toBe(2);
  });

  test('a normal student cannot get the list of all users', async () => {
    const { token } = await registerUser();

    const res = await request(app).get('/api/users').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
  });

  test('a logged-in user can read one user by id', async () => {
    const { user, token } = await registerUser();

    const res = await request(app).get(`/api/users/${user._id}`).set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Test Student');
  });

  test('returns 400 for an invalid user id', async () => {
    const { token } = await registerUser();

    const res = await request(app).get('/api/users/not-an-id').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(400);
  });

  test('a user can update their own profile', async () => {
    const { user, token } = await registerUser();

    const res = await request(app)
      .put(`/api/users/${user._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'New Name', program: 'Game Programming' });

    expect(res.status).toBe(200);
    expect(res.body.name).toBe('New Name');
    expect(res.body.program).toBe('Game Programming');
    expect(res.body.password).toBeUndefined();
  });

  test('a user can log in with a changed password', async () => {
    const { user, token } = await registerUser();
    await request(app)
      .put(`/api/users/${user._id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ password: 'newpass456' });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'student@my.centennialcollege.ca', password: 'newpass456' });

    expect(res.status).toBe(200);
  });

  test("a user cannot update someone else's profile", async () => {
    const first = await registerUser();
    const second = await registerUser({ email: 'second@my.centennialcollege.ca' });

    const res = await request(app)
      .put(`/api/users/${first.user._id}`)
      .set('Authorization', `Bearer ${second.token}`)
      .send({ name: 'Changed' });

    expect(res.status).toBe(403);
  });

  test('a user can delete their own account', async () => {
    const { user, token } = await registerUser();

    const res = await request(app).delete(`/api/users/${user._id}`).set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);

    // after deleting, the old token no longer works
    const me = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(me.status).toBe(401);
  });

  test("deleting a user also deletes that user's listings", async () => {
    const { user, token } = await registerUser();
    const other = await registerUser({ email: 'other@my.centennialcollege.ca' });
    const listing = { title: 'Desk Lamp', description: 'Works well', category: 'furniture', price: 15 };
    await request(app).post('/api/listings').set('Authorization', `Bearer ${token}`).send(listing);
    await request(app).post('/api/listings').set('Authorization', `Bearer ${other.token}`).send(listing);

    const res = await request(app).delete(`/api/users/${user._id}`).set('Authorization', `Bearer ${token}`);
    expect(res.body.listingsDeleted).toBe(1);

    // only the other user's listing is left
    const all = await request(app).get('/api/listings');
    expect(all.body.total).toBe(1);
    expect(all.body.listings[0].seller.name).toBe('Test Student');
  });

  test('admin can delete any user', async () => {
    const { user } = await registerUser();
    const admin = await registerAdmin();

    const res = await request(app).delete(`/api/users/${user._id}`).set('Authorization', `Bearer ${admin.token}`);

    expect(res.status).toBe(200);
  });
});
