import {
  type RedisFunctions,
  type RedisModules,
  type RedisScripts,
  createClient,
  type RedisClientType
} from 'redis';
import { REDIS_URL } from 'src/config/constants';

type RedisClientConnection = RedisClientType<
  RedisModules,
  RedisFunctions,
  RedisScripts
>;

class RedisHelper {
  private client: RedisClientConnection | undefined;
  private isConnected: boolean = false;

  async init(): Promise<void> {
    if (!this.isConnected) {
      this.client = await createClient({
        url: REDIS_URL
      }).connect();
      this.isConnected = true;
    }
  }

  async putItem(key: string, value: string, ttl?: number): Promise<void> {
    await this.init();
    if (ttl !== undefined) {
      await this.client?.set(key, value, { EX: ttl });
    } else {
      await this.client?.set(key, value);
    }
  }

  async getItem(key: string): Promise<string | null | undefined> {
    await this.init();
    const value = await this.client?.get(key);
    return value;
  }

  async incrementItem(key: string): Promise<number | undefined | null> {
    await this.init();
    const exists = await this.getItem(key);
    if (exists != null) {
      return await this.client?.incr(key);
    }
    return null;
  }
}

export const redisHelper = new RedisHelper();
