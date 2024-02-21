import {
  IsDefined,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
} from 'class-validator';

export class InquireServiceFeeDto {
  @IsNotEmpty()
  @IsDefined()
  @IsNumber()
  institutionId: number;

  @IsNotEmpty()
  @IsDefined()
  @IsNumber()
  aggregatorId: number;

  @IsNotEmpty()
  @IsDefined()
  @IsIn([1, 2, 3, 4, 5, 6, 8])
  transactionType: number;

  @IsNotEmpty()
  @IsDefined()
  @IsNumber()
  amount: number;

  @IsOptional()
  @IsNumber()
  isCtm: number;
}
