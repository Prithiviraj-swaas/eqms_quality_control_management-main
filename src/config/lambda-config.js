import dotenv from 'dotenv';
dotenv.config();
const NODE_ENV = process.env.NODE_ENV;
export const LAMBDA_FUNCTION_NAME= process.env.LAMBDA_FUNCTION_NAME;
const lambdaConfig = NODE_ENV === 'LOCAL' ? {
  LAMBDA_REGION: process.env.LAMBDA_REGION,
  LAMBDA_ACCESS_KEY: process.env.LAMBDA_ACCESS_KEY,
  LAMBDA_SECRET_ACCESS: process.env.LAMBDA_SECRET_ACCESS,
  NODE_ENV
} : {};

export default lambdaConfig;