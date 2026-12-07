import path from 'node:path';

const NODE_ENVS = ['development', 'test', 'production'] as const;

export type NodeEnv = (typeof NODE_ENVS)[number];

export interface Config {
  readonly nodeEnv: NodeEnv;
  readonly port: number;
  readonly corsOrigin: string;
}

try {
  // Variables already set in the environment take precedence over .env.
  // The path resolves to backend/.env from both src/config and dist/config.
  process.loadEnvFile(path.resolve(import.meta.dirname, '../../.env'));
} catch (err) {
  if ((err as NodeJS.ErrnoException).code !== 'ENOENT') throw err;
}

function isNodeEnv(value: string): value is NodeEnv {
  return (NODE_ENVS as readonly string[]).includes(value);
}

export function loadConfig(source: NodeJS.ProcessEnv): Config {
  const nodeEnv = source.NODE_ENV || 'development';
  if (!isNodeEnv(nodeEnv)) {
    throw new Error(`NODE_ENV must be one of: ${NODE_ENVS.join(', ')}`);
  }

  const port = Number(source.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535');
  }

  // CORS requests carry credentials, so a wildcard origin is not allowed.
  const corsOrigin = source.CORS_ORIGIN || 'http://localhost:4200';
  if (!URL.canParse(corsOrigin) || new URL(corsOrigin).origin !== corsOrigin) {
    throw new Error('CORS_ORIGIN must be a single origin, e.g. http://localhost:4200');
  }

  return Object.freeze({ nodeEnv, port, corsOrigin });
}

export const config = loadConfig(process.env);
