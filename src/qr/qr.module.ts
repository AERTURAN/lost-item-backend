import { Module } from '@nestjs/common';
import { QrService } from './qr.service';
import { QrController } from './qr.controller';
import { QrCode, QrCodeSchema } from './schemas/qr.schema';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersModule } from 'src/users/users.module';
import { SharedJwtModule } from 'src/common/shared-jwt.module';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';

@Module({
  imports: [
    SharedJwtModule,
    MongooseModule.forFeature([{ name: QrCode.name, schema: QrCodeSchema }]),
    UsersModule,
  ],
  providers: [QrService, JwtAuthGuard],
  controllers: [QrController],
  exports: [QrService],
})
export class QrModule {}
