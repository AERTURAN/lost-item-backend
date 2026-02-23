import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { GetUser } from 'src/common/decorators/user.decorator';
import { Roles } from 'src/common/decorators/roles.decorator';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { UpdateUserDto } from './dto/update-user.dto';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private userService: UsersService) {}

  @Get('me')
  @Roles('member', 'admin')
  @HttpCode(HttpStatus.OK)
  async getProfile(@GetUser() user) {
    return user;
  }
  @Patch('me')
  @Roles('member', 'admin')
  @HttpCode(HttpStatus.OK)
  async updateOwnProfile(
    @GetUser('id') userId: string,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    const user = await this.userService.updateOwnProfile(userId, updateUserDto);

    return user;
  }
  // @Get('admin/me')
  // @UseGuards(JwtAuthGuard)
  // @HttpCode(HttpStatus.OK)
  // async getAdminPage(@Request() req) {
  //   return req.user;
  // }
}
