import appConfig from '../config/app-config.js';
import commonConstants from '../constants/common-constants.js';

const corsOptions = () => {
  const corsOrigins = appConfig.CORS_ORIGIN;
  const corsOption = {
    origin: (origin, callback) => {
      const allowedOrigins = corsOrigins;
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(commonConstants?.ERROR_MESSAGES?.CORS_NOT_ALLOWED));
      }
    },
    credentials: true,
    optionsSuccessStatus: 204,
  };

  return corsOption;
};

export default corsOptions;
