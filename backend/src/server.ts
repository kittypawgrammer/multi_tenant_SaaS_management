import { app } from './app.js';
import { config } from './config/env.js';

// Express 5 passes listen errors (e.g. port in use) to this callback.
app.listen(config.port, (err) => {
  if (err) {
    console.error(err);
    process.exit(1);
  }
  console.log(`API listening on port ${config.port} (${config.nodeEnv})`);
});
