# COLTCART – Backend

Express + MongoDB (Mongoose) backend using the MVC structure, with JWT authentication.

## Setup
1. `npm install`
2. Copy `.env.example` to `.env` and fill in `MONGO_URI` (local MongoDB or MongoDB Atlas) and `JWT_SECRET`.
3. `npm run dev` (auto-restart) or `npm start`
4. Open http://localhost:5000 to check that the API is running.

## Data scripts
- `npm run seed`: adds sample users and listings (password for all sample users: `password123`)
- `npm run cleanup`: shows listings whose seller account no longer exists. Add `-- --delete` to delete them.

Deleting a user through the API also deletes that user's listings.

## Performance & CORS
- **Indexes** on listings (`status` + `createdAt`, `listingType`, `category`, `seller`) so the marketplace and My Listings queries use an index instead of scanning every listing.
- **gzip compression** on responses (the listings response is about 70% smaller).
- **CORS:** set `CLIENT_URL` (comma-separated) to allow only the frontend, e.g. `CLIENT_URL=https://your-frontend.vercel.app,http://localhost:5173`. If it is not set, every website is allowed.

## Testing
`npm test` runs the unit tests in `tests/` (Jest + Supertest). They use a temporary in-memory MongoDB, so the real database is never touched.
- `auth.test.js`: register, login, current user
- `user.test.js`: user CRUD and permissions
- `listing.test.js`: listing CRUD, filters, search and permissions

## Folder structure
```
config/db.js                  MongoDB connection
models/User.js                User schema (password hashed with bcrypt)
models/Listing.js             Listing schema (sale / rent / trade / service)
controllers/authController.js register, login, me
controllers/userController.js user CRUD
controllers/listingController.js listing CRUD + filters
middleware/auth.js            protect (JWT check), authorize (roles)
routes/                       authRoutes.js, userRoutes.js, listingRoutes.js
server.js                     app entry point
```

## API endpoints
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | /api/auth/register | Public | Create account, returns token |
| POST | /api/auth/login | Public | Login, returns token |
| GET | /api/auth/me | Logged in | Current user |
| GET | /api/users | Admin | All users |
| GET | /api/users/:id | Logged in | One user |
| PUT | /api/users/:id | Owner / Admin | Update user |
| DELETE | /api/users/:id | Owner / Admin | Delete user |
| POST | /api/listings | Logged in | Create listing |
| GET | /api/listings | Public | Browse listings (filters below) |
| GET | /api/listings/my | Logged in | Current user's listings (incl. sold) |
| GET | /api/listings/:id | Public | One listing |
| PUT | /api/listings/:id | Seller / Admin | Update listing or change status (e.g. `{"status":"rented"}`) |
| DELETE | /api/listings/:id | Seller / Admin | Delete listing |

**Listing filters:** `listingType`, `category`, `condition`, `status` (default `available`), `minPrice`, `maxPrice`, `search` (title, description, course code, ISBN, tradeFor), `page`, `limit`
Example: `/api/listings?listingType=rent&category=electronics&maxPrice=20`

## Listing fields
| Field | Values / rules |
|---|---|
| title | Required, max 120 characters |
| description | Required |
| listingType | `sale` (default), `rent`, `trade`, `service` |
| category | `textbook`, `furniture`, `electronics`, `clothing`, `school supplies`, `digital`, `other` (required) |
| price | CA$, >= 0. Required except for trade (trade is always 0) |
| priceUnit | `fixed` (default), `hour`, `day`, `week`, `month`. Sale and trade are always `fixed` |
| tradeFor | Required for trade: what you want in return |
| condition | `new`, `like new`, `good` (default), `fair` |
| status | `available` (default). Then sale/service → `sold`, rent → `rented`, trade → `traded` |
| images, location, isbn, courseCode | Optional |

**Registration:** only Centennial College emails (`@my.centennialcollege.ca` or `@centennialcollege.ca`).

Protected routes need the header: `Authorization: Bearer <token>`

## Testing
Import `COLTCART.postman_collection.json` into Postman. Run the requests top to bottom: **Register** or **Login** first (the token is saved automatically), then **Listings**, then **Users** (the last request deletes the test account).

## Next steps
- Share the endpoint table above with the Frontend Developer
