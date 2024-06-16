import { IsDefined, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class SendOtpDto {
  @IsNotEmpty()
  @IsDefined()
  @IsString()
  mobileNumber: string;

  @IsNotEmpty()
  @IsDefined()
  @IsString()
  otpCode: string;
}

export class SendSmsDto {
  @IsNotEmpty()
  @IsDefined()
  @IsString()
  mobileNumber: string;

  @IsNotEmpty()
  @IsDefined()
  @IsString()
  message: string;
}
