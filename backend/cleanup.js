// Cleanup script – finds listings whose seller account no longer exists ("orphan" listings).
// Run from the backend folder:
//   npm run cleanup            -> only SHOWS the orphan listings, deletes nothing
//   npm run cleanup -- --delete -> deletes them
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Listing = require('./models/Listing');

const shouldDelete = process.argv.includes('--delete');

const cleanup = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  const userIds = (await User.find().select('_id')).map((u) => u._id);
  const filter = { seller: { $nin: userIds } };
  const orphans = await Listing.find(filter).select('title status');

  console.log(`Found ${orphans.length} listing(s) without a seller:`);
  orphans.forEach((l) => console.log(`  - ${l.title} (${l.status})`));

  if (orphans.length === 0) return;

  if (shouldDelete) {
    const { deletedCount } = await Listing.deleteMany(filter);
    console.log(`Deleted ${deletedCount} listing(s).`);
  } else {
    console.log('\nNothing deleted. Run "npm run cleanup -- --delete" to delete them.');
  }
};

cleanup()
  .catch((err) => {
    console.error('Cleanup failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
