import {
  IsDefined,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsEmail,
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

  @IsOptional()
  attachment: string;
}
