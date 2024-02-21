import {
  IsDefined,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsString,
  IsArray,
  IsOptional,
  IsNumberString,
  IsBoolean,
  IsObject,
} from 'class-validator';

export class BulkFundTransferDto {
  @IsNotEmpty()
  @IsDefined()
  @IsNumber()
  applicationId: number;

  @IsNotEmpty()
  @IsDefined()
  @IsString()
  userCode: string;

  @IsOptional()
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
  @IsArray()
  transactionDetails: [{}];

  @IsOptional()
  @IsNumberString()
  mobileNumber: string;

  @IsOptional()
  @IsString()
  merchantCode: string;

  @IsOptional()
  @IsNumber()
  attach: number;

  @IsOptional()
  @IsNumberString()
  otpCode: string;

  @IsOptional()
  @IsIn([1, 2], {
    message: 'Allowed values 1: TOTP, 2: OTP',
  })
  otpType: number;

  @IsOptional()
  @IsBoolean()
  isCtm: boolean;

  @IsOptional()
  @IsBoolean()
  isCtmV2: boolean;

  @IsOptional()
  @IsBoolean()
  isCtmV3: boolean;

  @IsOptional()
  @IsBoolean()
  isV2: boolean;

  @IsOptional()
  @IsBoolean()
  isRemittance: boolean;

  @IsOptional()
  @IsBoolean()
  isExternal: boolean;

  @IsOptional()
  @IsNumber()
  ctmAmount: number;

  @IsOptional()
  @IsString()
  ctmWalletCode: string;

  @IsOptional()
  @IsString()
  instapayAuth: string;

  @IsOptional()
  @IsBoolean()
  isDbc: boolean;

  @IsOptional()
  @IsArray()
  coopAllocationFee: [{}];

  @IsOptional()
  @IsArray()
  remitAllocationFee: [{}];

  @IsOptional()
  @IsArray()
  successfulPayout: [{}];

  @IsOptional()
  @IsArray()
  transactionFee: [{}];
}