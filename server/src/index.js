import { app } from './app.js';
import { mongoConnect } from './config/db.js';
import { env } from './config/env.js';

const start = async () => {
  try {
    await mongoConnect();
    app.listen(env.port, () => {
      console.log(`CipherSQLStudio API listening on port ${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start server', error);
    process.exit(1);
  }
};

start();
