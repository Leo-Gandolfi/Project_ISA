import { Module } from '@nestjs/common';
import { InterviewController } from './interview.controller';
import { InterviewService } from './interview.service';
import { LogModule } from 'src/log/log.module';
import { DatabaseModule } from 'src/database/database.module';
import { S3Module } from 'src/s3/s3.module';

@Module({
  imports: [LogModule, DatabaseModule, S3Module],
  controllers: [InterviewController],
  providers: [InterviewService]
})
export class InterviewModule {}
