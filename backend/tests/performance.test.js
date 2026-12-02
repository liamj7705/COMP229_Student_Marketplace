const { app, request, registerUser, sampleListing } = require('./helpers');
const Listing = require('../models/Listing');

describe('Performance', () => {
  test('listing indexes are created in MongoDB', async () => {
    await Listing.syncIndexes();
    const indexes = await Listing.collection.indexes();
    const keys = indexes.map((i) => Object.keys(i.key).join(','));

    expect(keys).toEqual(
      expect.arrayContaining([
        'status,createdAt',
        'status,listingType,createdAt',
        'status,category,createdAt',
        'seller,createdAt',
      ])
    );
  });

  test('the marketplace query uses an index instead of scanning every listing', async () => {
    await Listing.syncIndexes();
    const plan = await Listing.find({ status: 'available', category: 'textbook' })
      .sort({ createdAt: -1 })
      .explain('queryPlanner');

    // IXSCAN = MongoDB used an index; COLLSCAN would mean it read the whole collection
    const winningPlan = JSON.stringify(plan.queryPlanner.winningPlan);
    expect(winningPlan).toContain('IXSCAN');
    expect(winningPlan).not.toContain('COLLSCAN');
  });

  test('large responses are compressed with gzip', async () => {
    const { token } = await registerUser();
    // enough listings to make the response bigger than the 1 KB compression threshold
    for (let i = 0; i < 10; i += 1) {
      await request(app)
        .post('/api/listings')
        .set('Authorization', `Bearer ${token}`)
        .send({ ...sampleListing, title: `Book ${i}` });
    }

    const res = await request(app).get('/api/listings').set('Accept-Encoding', 'gzip');

    expect(res.status).toBe(200);
    expect(res.headers['content-encoding']).toBe('gzip');
  });
});

describe('CORS', () => {
  test('allows any website when CLIENT_URL is not set', async () => {
    const res = await request(app).get('/').set('Origin', 'http://localhost:5173');

    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173');
  });

  test('allows only the frontend URL when CLIENT_URL is set', async () => {
    let restrictedApp;
    process.env.CLIENT_URL = 'https://coltcart-frontend.example.com/';
    jest.isolateModules(() => {
      restrictedApp = require('../server'); // fresh copy that reads the new CLIENT_URL
    });
    delete process.env.CLIENT_URL;

    const allowed = await request(restrictedApp).get('/').set('Origin', 'https://coltcart-frontend.example.com');
    const blocked = await request(restrictedApp).get('/').set('Origin', 'https://some-other-site.com');

    expect(allowed.headers['access-control-allow-origin']).toBe('https://coltcart-frontend.example.com');
    expect(blocked.headers['access-control-allow-origin']).toBeUndefined();
  });
});
