const { app, request, registerUser, registerAdmin, sampleListing } = require('./helpers');

// Small helper: creates a listing as the given user
const createListing = (token, data = sampleListing) =>
  request(app).post('/api/listings').set('Authorization', `Bearer ${token}`).send(data);

describe('Listing API (/api/listings)', () => {
  describe('Create', () => {
    test('a logged-in user can create a listing', async () => {
      const { user, token } = await registerUser();

      const res = await createListing(token);

      expect(res.status).toBe(201);
      expect(res.body.title).toBe('Calculus Textbook');
      expect(res.body.seller).toBe(user._id); // seller comes from the token
      expect(res.body.status).toBe('available');
    });

    test('cannot create a listing without logging in', async () => {
      const res = await request(app).post('/api/listings').send(sampleListing);

      expect(res.status).toBe(401);
    });

    test('rejects a listing with missing required fields', async () => {
      const { token } = await registerUser();

      const res = await createListing(token, { title: 'No category or price' });

      expect(res.status).toBe(400);
    });

    test('a trade listing needs tradeFor and its price is always 0', async () => {
      const { token } = await registerUser();

      const missing = await createListing(token, { ...sampleListing, listingType: 'trade' });
      expect(missing.status).toBe(400);

      const ok = await createListing(token, { ...sampleListing, listingType: 'trade', tradeFor: 'Physics book' });
      expect(ok.status).toBe(201);
      expect(ok.body.price).toBe(0);
    });
  });

  describe('Read', () => {
    test('anyone can see the list of available listings', async () => {
      const { token } = await registerUser();
      await createListing(token);
      await createListing(token, { ...sampleListing, title: 'Desk Lamp', category: 'furniture', price: 15 });

      const res = await request(app).get('/api/listings');

      expect(res.status).toBe(200);
      expect(res.body.total).toBe(2);
      expect(res.body.listings[0].seller.name).toBe('Test Student');
    });

    test('filters by category and max price', async () => {
      const { token } = await registerUser();
      await createListing(token); // textbook, $40
      await createListing(token, { ...sampleListing, title: 'Desk Lamp', category: 'furniture', price: 15 });

      const res = await request(app).get('/api/listings?category=furniture&maxPrice=20');

      expect(res.body.total).toBe(1);
      expect(res.body.listings[0].title).toBe('Desk Lamp');
    });

    test('search finds listings by words in the title', async () => {
      const { token } = await registerUser();
      await createListing(token);

      const res = await request(app).get('/api/listings?search=calculus');

      expect(res.body.total).toBe(1);
    });

    test('anyone can get one listing by id', async () => {
      const { token } = await registerUser();
      const created = await createListing(token);

      const res = await request(app).get(`/api/listings/${created.body._id}`);

      expect(res.status).toBe(200);
      expect(res.body.title).toBe('Calculus Textbook');
    });

    test('returns 404 for a listing that does not exist', async () => {
      const res = await request(app).get('/api/listings/64b000000000000000000000');

      expect(res.status).toBe(404);
    });

    test('My Listings shows only my own listings, sold ones included', async () => {
      const me = await registerUser();
      const other = await registerUser({ email: 'other@my.centennialcollege.ca' });
      const mine = await createListing(me.token);
      await createListing(other.token);
      await request(app)
        .put(`/api/listings/${mine.body._id}`)
        .set('Authorization', `Bearer ${me.token}`)
        .send({ status: 'sold' });

      const res = await request(app).get('/api/listings/my').set('Authorization', `Bearer ${me.token}`);

      expect(res.status).toBe(200);
      expect(res.body.length).toBe(1);
      expect(res.body[0].status).toBe('sold');
    });
  });

  describe('Update', () => {
    test('the seller can update their listing', async () => {
      const { token } = await registerUser();
      const created = await createListing(token);

      const res = await request(app)
        .put(`/api/listings/${created.body._id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ price: 30, status: 'sold' });

      expect(res.status).toBe(200);
      expect(res.body.price).toBe(30);
      expect(res.body.status).toBe('sold');
    });

    test("another user cannot update someone else's listing", async () => {
      const seller = await registerUser();
      const other = await registerUser({ email: 'other@my.centennialcollege.ca' });
      const created = await createListing(seller.token);

      const res = await request(app)
        .put(`/api/listings/${created.body._id}`)
        .set('Authorization', `Bearer ${other.token}`)
        .send({ price: 1 });

      expect(res.status).toBe(403);
    });

    test('rejects a status that does not match the listing type', async () => {
      const { token } = await registerUser();
      const created = await createListing(token); // a "sale" listing

      const res = await request(app)
        .put(`/api/listings/${created.body._id}`)
        .set('Authorization', `Bearer ${token}`)
        .send({ status: 'rented' });

      expect(res.status).toBe(400);
    });
  });

  describe('Delete', () => {
    test('the seller can delete their listing', async () => {
      const { token } = await registerUser();
      const created = await createListing(token);

      const res = await request(app)
        .delete(`/api/listings/${created.body._id}`)
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);

      const check = await request(app).get(`/api/listings/${created.body._id}`);
      expect(check.status).toBe(404);
    });

    test("another user cannot delete someone else's listing", async () => {
      const seller = await registerUser();
      const other = await registerUser({ email: 'other@my.centennialcollege.ca' });
      const created = await createListing(seller.token);

      const res = await request(app)
        .delete(`/api/listings/${created.body._id}`)
        .set('Authorization', `Bearer ${other.token}`);

      expect(res.status).toBe(403);
    });

    test('admin can delete any listing', async () => {
      const seller = await registerUser();
      const admin = await registerAdmin();
      const created = await createListing(seller.token);

      const res = await request(app)
        .delete(`/api/listings/${created.body._id}`)
        .set('Authorization', `Bearer ${admin.token}`);

      expect(res.status).toBe(200);
    });
  });
});
