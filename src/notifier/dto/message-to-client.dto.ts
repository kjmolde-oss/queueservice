import {
  IsDefined,
  IsInt,
  IsNotEmpty,
  IsString
} from 'class-validator';

export class MessageToClientDto {
  @IsNotEmpty()
  @IsDefined()
  @IsString()
  personCode: string;

  @IsNotEmpty()
  @IsDefined()
  @IsInt()
  applicationId: number;

  @IsNotEmpty()
  @IsDefined()
  @IsString()
  message: string;
}
