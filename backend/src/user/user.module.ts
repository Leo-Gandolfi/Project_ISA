import { Module } from '@nestjs/common';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { DatabaseModule } from 'src/database/database.module';
import { EmployeePortalModule } from 'src/employee-portal/employee-portal.module';

@Module({
  imports: [DatabaseModule, EmployeePortalModule],
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService]
})
export class UserModule {}
