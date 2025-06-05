import { IsDefined, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class SendOtpDto {
  @IsNotEmpty()
  @IsDefined()
  @IsString()
  mobileNumber: string;

  @IsNotEmpty()
  @IsDefined()
  @IsString()
  otpCode: string;

  @IsOptional()
  @IsNumber()
  applicationId?: number;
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

  @IsOptional()
  @IsNumber()
  applicationId?: number;
}
