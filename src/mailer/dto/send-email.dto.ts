import {
  IsDefined,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsEmail,
  IsArray,
  IsNumber,
} from 'class-validator';

export class SendEmailDto {
  @IsNotEmpty()
  @IsDefined()
  @IsEmail()
  emailTo: string;

  @IsNotEmpty()
  @IsDefined()
  @IsString()
  subject: string;

  @IsNotEmpty()
  @IsDefined()
  @IsString()
  content: string;

  @IsArray()
  @IsOptional()
  attachments?: any[];

  @IsOptional()
  @IsNumber()
  applicationId?: number;
}
