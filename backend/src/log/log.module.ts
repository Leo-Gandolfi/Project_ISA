import { Module } from '@nestjs/common';
import { LogService } from './log.service';
import { LogController } from './log.controller';
import { DatabaseModule } from 'src/database/database.module';
import { EmployeePortalModule } from 'src/employee-portal/employee-portal.module';

@Module({
  imports: [DatabaseModule, EmployeePortalModule],
  providers: [LogService],
  controllers: [LogController],
  exports: [LogService]
})
export class LogModule {}
