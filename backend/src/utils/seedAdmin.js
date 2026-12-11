import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';
import User from '../models/User.js';

/**
 * Idempotent CLI helper to create or promote an initial admin user from env vars.
 */
async function seedAdmin() {
  const name = process.env.ADMIN_NAME || 'Venuora Admin';
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.error('Please set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env before running seed:admin.');
    process.exit(1);
  }

  try {
    await connectDB(env.mongoUri);
    const existing = await User.findOne({ email });

    if (existing) {
      if (existing.role !== 'admin') {
        existing.role = 'admin';
        await existing.save();
        console.log(`Updated existing user (${email}) to role: admin.`);
      } else {
        console.log(`Admin account already exists for ${email}.`);
      }
    } else {
      await User.create({ name, email, password, role: 'admin' });
      console.log(`Created admin account for ${email}.`);
    }
  } catch (error) {
    console.error('Failed to seed admin user:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedAdmin();
