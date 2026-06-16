import { defineConfig } from 'prisma/config';
import * as dotenv from 'dotenv';

// Load .env file so environmental variables are available to Prisma CLI
dotenv.config();

export default defineConfig({
  schema: 'prisma/schema.prisma',
  datasource: {
    // Prioritize DIRECT_URL (direct port 5432) for CLI operations like db push
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? '',
  },
});
