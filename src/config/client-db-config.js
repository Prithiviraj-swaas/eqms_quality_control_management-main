import { PrismaClient } from '../prisma/generated/client/index.js';
import commonConstants from '../constants/common-constants.js';
import dotenv from 'dotenv';
import logger from '../loggers/common-loggers.js';
dotenv.config();
const {
  SUCCESS_MESSAGES: { DATABASE_CONNECTION_SUCCESS },
  ERROR_MESSAGES: { DATABASE_CONNECTION_ERROR },
} = commonConstants;

const clientPrisma = {};
const createDynamicClientPrisma = async (dbCache, databaseUrl) => {
  if (!clientPrisma[dbCache]) {
    const prisma = new PrismaClient({
      datasources: {
        db: {
          url: databaseUrl,
        },
      },
    });
    try {
      prisma.$connect();
      logger.info(DATABASE_CONNECTION_SUCCESS);
      clientPrisma[dbCache] = prisma;
    } catch (error) {
      const err = error;
      logger.error(DATABASE_CONNECTION_ERROR);
      throw err;
    }
  }

  return clientPrisma[dbCache];
};
export default createDynamicClientPrisma;