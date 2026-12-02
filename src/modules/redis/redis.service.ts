import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { createClient, RedisClientType } from 'redis';

@Injectable()
export class RedisService implements OnModuleInit {
  private readonly logger = new Logger(RedisService.name);
  private client?: RedisClientType;

  onModuleInit() {
    const host = process.env.REDIS_HOST?.trim();
    const port = Number(process.env.REDIS_PORT);
    const password = process.env.REDIS_PASSWORD?.trim();

    if (!host || !Number.isInteger(port) || port < 1) {
      this.logger.warn('Redis configuration is incomplete; Redis will be disabled.');
      return;
    }

    const credentials = password ? `:${encodeURIComponent(password)}@` : '';
    const client = createClient({
      url: `redis://${credentials}${host}:${port}`,
      socket: {
        connectTimeout: 2000,
        reconnectStrategy: false,
      },
    });
    this.client = client;

    client.on('error', (err) => {
      this.logger.error('Redis Client Error', err);
    });

    void client
      .connect()
      .then(() => {
        this.logger.log('Redis connected successfully');
      })
      .catch((error: unknown) => {
        if (this.client === client) {
          this.client = undefined;
        }
        this.logger.warn(
          `Redis unavailable; continuing without Redis cache. ${error instanceof Error ? error.message : ''}`,
        );
      });
  }

  async set(key: string, value: string, ttlSeconds?: number) {
    if (!this.client?.isReady) {
      return;
    }

    if (ttlSeconds) {
      await this.client.set(key, value, { EX: ttlSeconds });
      return;
    }

    await this.client.set(key, value);
  }

  async get(key: string) {
    if (!this.client?.isReady) {
      return null;
    }

    return this.client.get(key);
  }

  async del(key: string) {
    if (!this.client?.isReady) {
      return;
    }

    await this.client.del(key);
  }
}
