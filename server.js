import http from 'http';
import app from './src/app.js';
import appConfig from './src/config/app-config.js';
import dotenv from 'dotenv';
dotenv.config();

const port = appConfig.PORT;

// Create a server with the exported express app
const server = http.createServer(app);

// Start the server and listen on the specified port
server.listen(port, function () {
  console.log(`API running on localhost:${port}`);
});
