import app from './app';
import { env } from './config/env';
import { prisma } from './config/prisma';

async function start() {
  try {
    await prisma.$connect();
    console.log('Connected to MySQL database via Prisma.');
    app.listen(env.port, () => {
      console.log(`Legalhigh Backend API listening on http://localhost:${env.port}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
