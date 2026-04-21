const mongoose = require('mongoose');
require('dotenv').config();

async function update() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    const db = mongoose.connection.db;
    const res = await db.collection('users').updateOne(
      { email: 'alice@aams.edu' },
      { $set: { email: 'faculty@aams.edu' } }
    );
    console.log(res);
  } catch (err) {
    console.error(err);
  } finally {
    process.exit(0);
  }
}
update();
