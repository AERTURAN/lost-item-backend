import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Post,
  Query,
  Redirect,
  Req,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterUserDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import {
  ForgotPasswordDto,
  ResetPasswordDto,
  VerifyCodeDto,
} from './dto/forgetPassword.dto';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}
  @Post('register')
  async register(@Body() registerDto: RegisterUserDto) {
    const newUser = await this.authService.register(registerDto);
    return { message: 'User registered successfully', user: newUser };
  }
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Get('verify-email')
  @Redirect()
  async verifyEmail(@Query('token') token: string) {
    await this.authService.verifyEmail(token);
    const baseUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    return {
      url: `${baseUrl}/email-verified`,
      statusCode: 302,
    };
  }
  @Post('forgot-password')
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto.email);
  }

  @Post('verify-reset-code')
  async verifyResetCode(@Body() dto: VerifyCodeDto) {
    return this.authService.verifyResetCode(dto.email, dto.code);
  }

  @Post('reset-password')
  async resetPassword(
    @Headers('authorization') authHeader: string,
    @Body() dto: ResetPasswordDto,
  ) {
    const tempToken = authHeader.replace('Bearer ', '');
    return this.authService.resetPassword(tempToken, dto.newPassword);
  }
  // @Get('profile')
  // @HttpCode(HttpStatus.OK)
  // async getCurrentUser(@Body() token: string) {
  //   const user = await this.authService.getCurrentUser(token);
  //   console.log('Login attempt for user:', user);
  //   return user;
  // }
}
