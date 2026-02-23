import {
  IsBoolean,
  IsOptional,
  IsPhoneNumber,
  IsString,
  Length,
  Matches,
} from 'class-validator';

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @Length(2, 50)
  @Matches(/^[a-zA-ZğüşıöçĞÜŞİÖÇ\s]+$/, {
    message: 'The name can only contain letters and spaces.',
  })
  name?: string;
  @IsOptional()
  @IsString()
  @IsPhoneNumber()
  phone?: string;

  @IsOptional()
  @IsString()
  @Length(10, 200)
  address?: string;

  @IsOptional()
  @IsBoolean()
  showName: boolean;
  @IsOptional()
  @IsBoolean()
  showAddress: boolean;
  @IsOptional()
  @IsBoolean()
  showPhone: boolean;
}
