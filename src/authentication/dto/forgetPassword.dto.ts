import { IsEmail, IsString, Length } from 'class-validator';

export class ForgotPasswordDto {
  @IsEmail()
  email: string;
}

// verify-code.dto.ts
export class VerifyCodeDto {
  @IsEmail()
  email: string;

  @IsString()
  @Length(6, 6)
  code: string;
}

// reset-password.dto.ts
export class ResetPasswordDto {
  @IsString()
  @Length(6, 50)
  newPassword: string;
}
