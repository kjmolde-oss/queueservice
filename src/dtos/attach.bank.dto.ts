import {
  IsDefined,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class AttachBankDto {
  @IsDefined()
  @IsNotEmpty()
  @IsString()
  walletCode: string;

  @IsDefined()
  @IsNotEmpty()
  @IsNumber()
  institutionId: number;

  @IsDefined()
  @IsNotEmpty()
  @IsNumber()
  @IsIn([1, 2])
  type: number;

  @IsDefined()
  @IsNotEmpty()
  @IsString()
  accountNumber: string;

  @IsDefined()
  @IsNotEmpty()
  @IsString()
  accountName: string;

  @IsOptional()
  @IsString()
  alternateName: string;
}
