import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UsersModule } from 'src/users/users.module';
import { AuthController } from './auth.controller';
import { SharedJwtModule } from 'src/common/shared-jwt.module';
import { MailModule } from 'src/mail/mail.module';

@Module({
  imports: [UsersModule, SharedJwtModule, MailModule],
  providers: [AuthService],
  controllers: [AuthController],
})
export class AuthModule {}
