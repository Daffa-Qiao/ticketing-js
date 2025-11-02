import dotenv from 'dotenv';
import { Redis } from 'ioredis';

dotenv.config();

const redisUrl = process.env.REDIS_URL || `redis://${process.env.REDIS_HOST || 'localhost'}:${process.env.REDIS_PORT || '6379'}`;

// Use the object form to satisfy ioredis v5 typings
// Pass the connection URL directly which matches Redis constructor overloads
export const redis = new Redis(redisUrl);



