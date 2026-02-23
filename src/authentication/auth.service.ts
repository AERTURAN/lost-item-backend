import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersService } from 'src/users/users.service';
import { RegisterUserDto } from './dto/register.dto';
import { CreateUserDto } from 'src/users/dto/create-user.dto';
import { LoginDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { MailService } from 'src/mail/mail.service';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private mailService: MailService,
  ) {}
  async register(registerDto: RegisterUserDto) {
    const existingEmail = await this.usersService.findUserByEmail(
      registerDto.email,
    );
    if (existingEmail) {
      throw new ConflictException('This email is already registered');
    }

    const userData: CreateUserDto = {
      name: registerDto.name,
      email: registerDto.email,
      password: registerDto.password,
    };

    const user = await this.usersService.createUser(userData);
    if (!user) {
      throw new InternalServerErrorException('Could not create user.');
    }
    // mail göndereceğin zaman aç
    this.mailService.sendVerifyEmail(user.emailVerificationToken, user.email);

    return user;
  }
  async login(loginDto: LoginDto) {
    const user = await this.usersService.findUserByEmail(loginDto.email);
    if (!user) {
      throw new NotFoundException({
        message: 'User not found',
        error: 'The requested user does not exist',
        email: loginDto.email,
      });
    }
    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.password,
    );

    if (!user || !isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const payload = { email: user.email, sub: user._id, role: user.role };
    const token = this.jwtService.sign(payload);
    return {
      access_token: token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        phone: user.phone,
        address: user.address,
        qrCodes: user.qrCodes,
        createdAt: user.createdAt,
      },
    };
  }
  async verifyEmail(verificationToken: string) {
    const user = await this.usersService.verifyEmail(verificationToken);
    if (!user) throw new BadRequestException('Invalid or expired verification link');

    return {
      success: true,
      message: 'Email successfully verified',
    };
  }
  async forgotPassword(email: string) {
    const code = Math.floor(100000 + Math.random() * 900000).toString();

    await this.usersService.forgotPassword(email, code);

    // Email gönder
    await this.mailService.sendPasswordResetCode(email, code);

    return { message: 'The reset code has been sent to your email.' };
  }

  async verifyResetCode(email: string, code: string) {
    const user = await this.usersService.verifyResetCode(email, code);

    if (!user) {
      throw new BadRequestException('Invalid or expired code');
    }

    const tempToken = this.jwtService.sign(
      { sub: user.id, type: 'password_reset' },
      { expiresIn: '5m' },
    );

    return {
      success: true,
      tempToken,
      message: 'Code verified.',
    };
  }

  async resetPassword(tempToken: string, newPassword: string) {
    try {
      const payload = this.jwtService.verify(tempToken);

      if (payload.type !== 'password_reset') {
        throw new UnauthorizedException();
      }

      await this.usersService.resetPassword(payload.sub, newPassword);

      return { success: true, message: 'Password successfully changed.' };
    } catch (error) {
      console.log(error);
      throw new UnauthorizedException('Invalid or expired tokens');
    }
  }
  // async getCurrentUser(token: string) {
  //   const payload = this.jwtService.verify(token);
  //   console.log('payload', payload);
  //   // const currentUser = await this.usersService.findUserById();
  //   return null;
  // }
}
