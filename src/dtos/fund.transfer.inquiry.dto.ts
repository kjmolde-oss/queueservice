import {
  IsDefined,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsString,
  IsArray,
  IsOptional,
} from 'class-validator';

export class FundTransferInquiryDto {
  @IsNotEmpty()
  @IsDefined()
  @IsNumber()
  applicationId: number;

  @IsOptional()
  @IsDefined()
  @IsString()
  walletCode: string;

  @IsNotEmpty()
  @IsDefined()
  @IsIn([1, 2, 3, 4, 5, 9], {
    message:
      'Allowed values 1: Wallet Balance, 2: Online Bank Transfer,' +
      '3. Credit Card, 4. Cash, 5. Cheque, 9. Others',
  })
  tenderId: number;

  @IsNotEmpty()
  @IsDefined()
  @IsString()
  mobile: string;

  @IsNotEmpty()
  @IsDefined()
  @IsNumber()
  amount: number;

  @IsOptional()
  @IsString()
  message: '';
}

export class RemittanceTransferInquiryDto extends FundTransferInquiryDto {
  @IsNotEmpty()
  @IsDefined()
  @IsString()
  merchantCode: string;

  @IsOptional()
  walletCode: string;
}

export class RecentFundTransfersDto {
  @IsNotEmpty()
  @IsDefined()
  @IsString()
  walletCode: string;

  @IsNotEmpty()
  @IsDefined()
  @IsNumber()
  page: number;

  @IsNotEmpty()
  @IsDefined()
  @IsNumber()
  limit: number;
}
