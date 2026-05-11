import { neon } from '@neondatabase/serverless';

const sql = neon('postgresql://neondb_owner:npg_XxIvGMHBD14K@ep-jolly-feather-aqik10if-pooler.c-8.us-east-1.aws.neon.tech/neondb?sslmode=require');

try {
  await sql`CREATE TYPE "Role" AS ENUM ('SUPER_ADMIN', 'INSTITUTE_ADMIN', 'BATCH_MANAGER', 'STUDENT')`;
  console.log('✅ Role enum created');
  await sql`CREATE TYPE "QuestionType" AS ENUM ('PAST_PAPER', 'AI_GENERATED', 'AI_HARDER')`;
  console.log('✅ QuestionType enum created');
  await sql`CREATE TYPE "SessionStatus" AS ENUM ('IN_PROGRESS', 'PAUSED_FOR_DIAGNOSIS', 'COMPLETED', 'ABANDONED')`;
  console.log('✅ SessionStatus enum created');
  console.log('🎉 Done!');
} catch (err) {
  console.error('❌ Error:', err.message);
}