import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './authentication/auth.module';
import { ConfigModule } from '@nestjs/config';
import { QrModule } from './qr/qr.module';
import { MailModule } from './mail/mail.module';
import { Reflector } from '@nestjs/core';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    UsersModule,
    AuthModule,
    QrModule,
    MailModule,
  ],
  controllers: [AppController],
  providers: [AppService, { provide: Reflector, useClass: Reflector }],
})
export class AppModule {}

// { provide: APP_GUARD, useClass: JwtAuthGuard }
