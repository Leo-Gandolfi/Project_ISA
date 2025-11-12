import { Module } from '@nestjs/common';
import { ResumeController } from './resume.controller';
import { ResumeService } from './resume.service';
import { LogModule } from 'src/log/log.module';
import { DatabaseModule } from 'src/database/database.module';
import { S3Module } from 'src/s3/s3.module';

@Module({
  imports: [LogModule, DatabaseModule, S3Module],
  controllers: [ResumeController],
  providers: [ResumeService]
})
export class ResumeModule {}
