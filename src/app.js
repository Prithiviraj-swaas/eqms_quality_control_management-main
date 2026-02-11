import express from 'express';
import bodyparser from 'body-parser';
import cors from 'cors';
import mainRouter from './routes/index.js';
import errorHandler from './middlewares/error-handler.js';
import postResponseLogMiddleware from '../src/middlewares/post-response-log.js';
import sanitizeInputMiddleware from './middlewares/input-sanitizer.js';
import corsOptions from './middlewares/cors-options.js';
import endpoints from './constants/api-path-constants.js';
import helmet from 'helmet';
import initializePermissions from './middlewares/permissions-init-middleware.js';

const { APPLICATION_BASE_PATH } = endpoints;
const app = express();
app.use(cors(corsOptions()));
app.use(bodyparser.json());
app.use(helmet());
app.use(bodyparser.urlencoded({ extended: false }));
app.use(sanitizeInputMiddleware);
app.use(initializePermissions);
app.use(postResponseLogMiddleware);
// Use the main router for all routes
app.use(APPLICATION_BASE_PATH, mainRouter);

app.use(errorHandler.resourceNotFoundErrorHandler);
app.use(errorHandler.commonErrorHandler);
export default app;
