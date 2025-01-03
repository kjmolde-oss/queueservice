import {
  IsDefined, 
  IsNotEmpty, 
  IsNumber, 
  IsOptional,
  IsString
} from "class-validator";

export class GetTransactionFeeDto {
  @IsNotEmpty()
  @IsDefined()
  @IsNumber()
  amount: number;

  @IsNotEmpty()
  @IsDefined()
  @IsNumber()
  institutionId: number;

  @IsOptional()
  @IsNumber()
  transactionCodeId: number = 0;

  @IsOptional()
  @IsString()
  transactionCode: string = '';

  @IsDefined()
  @IsNotEmpty()
  @IsNumber()
  userId: number;

  @IsOptional()
  @IsNumber()
  applicationId: number = 1;

  @IsOptional()
  @IsNumber()
  merchantId: number;
}