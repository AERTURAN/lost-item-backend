import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from './schemas/user.schema';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { SharedJwtModule } from 'src/common/shared-jwt.module';
import { RolesGuard } from 'src/common/guards/roles.guard';

@Module({
  imports: [
    SharedJwtModule,
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
  ],
  providers: [UsersService, JwtAuthGuard, RolesGuard],
  controllers: [UsersController],
  exports: [UsersService, RolesGuard],
})
export class UsersModule {}
