import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { executeQuery } from '../utils/dbQuery.js'; // your helper function
import * as userQuery from '../models/user.model.js';

const defaultAvatar='defaultAvatar.jpg';
async function seedAdmin() {
  const adminEmail = process.env.ADMIN_EMAIL || 'antadmin.flmpgen2@gmail.com';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@!!123';
  const row=await userQuery.getUserByEmail(adminEmail);
  if (row.length > 0) {
    console.log('Admin already exists.');
    return;
  }
  // Hash password
  const salt = await bcrypt.genSalt();
  const hashedPassword = await bcrypt.hash(adminPassword, salt);

  await userQuery.createUser(['Admin System', adminEmail, hashedPassword, 3,defaultAvatar])
  console.log(`Admin created: ${adminEmail}`);
}

// Run the seeder
seedAdmin().catch((err) => console.error(err));
