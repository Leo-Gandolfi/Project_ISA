import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import { PrismaService } from './database/prisma.service';
import { UserModule } from './user/user.module';
import { JobModule } from './job/job.module';
import { ResumeModule } from './resume/resume.module';
import { InterviewModule } from './interview/interview.module';
import { AuthModule } from './auth/auth.module';
import { CommonModule } from './common/common.module';
import { ConfigModule } from '@nestjs/config';
import { ConfigModule as ConfigApiUrl } from './config/config.module';
import { S3Module } from './s3/s3.module';
import { AgentModule } from './agent/agent.module';
import { RegionModule } from './region/region.module';
import { StateModule } from './state/state.module';
import { MunicipalityModule } from './municipality/municipality.module';
import { LogModule } from './log/log.module';
import { EmployeePortalModule } from './employee-portal/employee-portal.module';
import { CsodModule } from './CSOD';
import { VacancyModule } from './vacancy/vacancy.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    DatabaseModule,
    UserModule,
    RegionModule,
    StateModule,
    MunicipalityModule,
    LogModule,
    JobModule,
    ResumeModule,
    InterviewModule,
    ConfigModule,
    ConfigApiUrl,
    CommonModule,
    S3Module,
    AuthModule,
    AgentModule,
    EmployeePortalModule,
    CsodModule,
    VacancyModule
  ],
  
  controllers: [],
  providers: [PrismaService],
})


export class AppModule { }
