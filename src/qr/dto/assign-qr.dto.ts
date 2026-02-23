import { IsDefined, IsString } from 'class-validator';

export class AssignQrDto {
  @IsDefined()
  @IsString()
  qrName: string;
}
