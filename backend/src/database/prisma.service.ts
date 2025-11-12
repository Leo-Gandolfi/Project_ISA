import { Injectable, INestApplication, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '../../generated/prisma';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  constructor() {
    // habilita logs no terminal
    super({ log: ['query', 'info', 'warn', 'error'] });
  }
  async onModuleInit() {
    await this.$connect();
  }
//   async enableShutdownHooks(app: INestApplication) {
//     this.$on('beforeExit', async () => { await app.close(); });
//   }
}
