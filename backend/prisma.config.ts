import { defineConfig } from 'prisma/config';
import * as dotenv from 'dotenv';

// Load .env file so DATABASE_URL is available at Prisma CLI time
dotenv.config();

export default defineConfig({
  schema: 'prisma/schema.prisma',
  datasource: {
    url: process.env.DATABASE_URL ?? '',
  },
});
