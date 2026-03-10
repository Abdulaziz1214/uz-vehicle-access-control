import { env } from './config/env.js';
import { createApp } from './app.js';
import { initializeDatabase } from './db/database.js';
import { seedDatabase } from './db/seed.js';

initializeDatabase();
seedDatabase();

const app = createApp();

app.listen(env.SERVER_PORT, () => {
  console.log(`Server listening on http://localhost:${env.SERVER_PORT}`);
});
