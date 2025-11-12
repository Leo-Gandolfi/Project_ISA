import { Module } from '@nestjs/common';
import { JobController } from './job.controller';
import { JobService } from './job.service';
import { LogModule } from 'src/log/log.module';
import { DatabaseModule } from 'src/database/database.module';

@Module({
  imports: [LogModule, DatabaseModule],
  controllers: [JobController],
  providers: [JobService]
})
export class JobModule {}
