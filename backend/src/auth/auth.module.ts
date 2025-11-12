import { forwardRef, Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtModule } from '@nestjs/jwt';
import { HttpModule } from '@nestjs/axios';
import { UserModule } from 'src/user/user.module';
import * as dotenv from 'dotenv';
import { DatabaseModule } from 'src/database/database.module';
import { ConfigModule } from 'src/config/config.module';
dotenv.config();

@Module({
  imports: [forwardRef(() => UserModule), JwtModule.register({
    global: true,
    secret: process.env.SECRET_KEY_APPLICATION || '',
    signOptions: { expiresIn: '86400s' }
  }), HttpModule, DatabaseModule, ConfigModule],
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService]
})
export class AuthModule {}
