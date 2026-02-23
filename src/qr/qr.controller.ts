import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Redirect,
  Req,
  UseGuards,
} from '@nestjs/common';
import { QrService } from './qr.service';
import { GenerateQrDto } from './dto/generate-qr.dto';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { GetUser } from 'src/common/decorators/user.decorator';
import { AssignQrDto } from './dto/assign-qr.dto';
import { Public } from 'src/common/decorators/public.decorator';

@Controller('qr-codes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class QrController {
  constructor(private readonly qrService: QrService) {}

  @Post('create')
  @Roles('admin')
  @HttpCode(HttpStatus.OK)
  async generateQr(@Body() generateQrDto: GenerateQrDto) {
    return await this.qrService.generateQr(generateQrDto);
  }

  @Patch(':hash/assign')
  @HttpCode(HttpStatus.OK)
  async assignQr(
    @Param('hash') hash: string,
    @GetUser('id') userId: string,
    @Body() assignQrDto: AssignQrDto,
  ) {
    return await this.qrService.assignQr(hash, userId, assignQrDto.qrName);
  }

  @Patch(':hash/release')
  @HttpCode(HttpStatus.OK)
  async releaseQr(@Param('hash') hash: string, @GetUser('id') userId: string) {
    return await this.qrService.releaseQr(hash, userId);
  }

  @Get('my-qrs')
  @HttpCode(HttpStatus.OK)
  async getQrsByUser(@GetUser('id') userId: string) {
    return await this.qrService.getQrsByUser(userId);
  }

  @Get('all-qrs')
  @Roles('admin')
  @HttpCode(HttpStatus.OK)
  async getAllQrs() {
    return await this.qrService.getAllQrs();
  }

  @Get(':hash/info')
  @Roles('admin')
  @HttpCode(HttpStatus.OK)
  async getQrInfo(@Param('hash') hash: string) {
    return await this.qrService.getQrInfo(hash);
  }

  @Get(':hash')
  @Public()
  @Redirect() // 👈 NestJS decorator'ı
  async scanQr(@Param('hash') hash: string, @Req() request: Request) {
    const qrCode = await this.qrService.getQrInfo(hash);
    const userAgent = request.headers['user-agent'].toLowerCase();

    if (
      userAgent.includes('mobile') ||
      userAgent.includes('android') ||
      userAgent.includes('iphone')
    ) {
      return {
        url: qrCode
          ? `http://192.168.1.102:3000/qr/${hash}`
          : `http://192.168.1.102:3000/qr-not-found`,
        statusCode: 302,
      };
    }
    return {
      url: qrCode
        ? `http://localhost:3000/qr/${hash}`
        : 'http://localhost:3000/qr-not-found',
      statusCode: 302,
    };
  }

  @Get(':hash/user')
  @Public()
  @HttpCode(HttpStatus.OK)
  async getQrOwnerInfo(@Param('hash') hash: string) {
    return await this.qrService.getQrOwnerInfo(hash);
  }
}
