import 'dotenv/config';

interface Config {
  port: number;
  mongodbUri: string;
  jwtSecret: string;
  jwtExpiresIn: string;
  clientUrl: string;
  nodeEnv: string;
}

const mongodbUri = process.env.MONGODB_URI;
const jwtSecret = process.env.JWT_SECRET;

if (!mongodbUri) {
  throw new Error('MONGODB_URI is not set');
}
if (!jwtSecret) {
  throw new Error('JWT_SECRET is not set');
}

const config: Config = {
  port: Number(process.env.PORT) || 5000,
  mongodbUri,
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:3000',
  nodeEnv: process.env.NODE_ENV || 'development',
};

export default config;
