import { Module } from '@nestjs/common';
import { UsersModule } from 'src/users/users.module';
import { MailService } from './mail.service';

@Module({
  imports: [UsersModule],
  exports: [MailService],
  providers: [MailService],
  //   controllers: [AuthController],
})
export class MailModule {}
