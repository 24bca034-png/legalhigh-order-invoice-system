import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  databaseUrl: process.env.DATABASE_URL || '',
  jwtSecret: process.env.JWT_SECRET || 'legalhigh_dev_secret_change_in_production',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  company: {
    name: process.env.COMPANY_NAME || 'Legalhigh Corporate Law LLP',
    gstin: process.env.COMPANY_GSTIN || '27AABCL1234F1Z5',
    stateCode: process.env.COMPANY_STATE_CODE || '27',
    stateName: process.env.COMPANY_STATE_NAME || 'Maharashtra',
    address:
      process.env.COMPANY_ADDRESS ||
      '14th Floor, Nariman Bhavan, Nariman Point, Mumbai - 400021',
    email: process.env.COMPANY_EMAIL || 'billing@legalhigh.com',
    phone: process.env.COMPANY_PHONE || '+91-22-6612-8900',
  },
};
