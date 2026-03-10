import mongoose from 'mongoose';
import pg from 'pg';
import { env } from './env.js';

const { Pool } = pg;

export const mongoConnect = async () => {
  await mongoose.connect(env.mongoUri);
};

export const pgPool = new Pool({
  connectionString: env.postgresUrl
});
