import { 
  IsDefined, 
  IsInt, 
  IsNotEmpty, 
  IsNumber, 
  IsOptional, 
  IsString } from 'class-validator';

export class GenericFetchDto {
  @IsDefined()
  @IsNotEmpty()
  @IsNumber()
  page: number;

  @IsDefined()
  @IsNotEmpty()
  @IsNumber()
  limit: number;
}

export class GenericFetchWithQueryDto extends GenericFetchDto {
  @IsOptional()
  @IsString()
  search: string;

  @IsOptional()
  @IsNumber()
  aggregatorId: number;
}

export class FetchByWalletCodeDto extends GenericFetchDto {
  @IsDefined()
  @IsNotEmpty()
  @IsString()
  walletCode: string;
}

export class GenericFetchWithQueryv2Dto extends GenericFetchDto {
  @IsOptional()
  @IsString()
  search: string;
}

export class FetchUserBanksv2Dto extends GenericFetchDto {
  @IsDefined()
  @IsNotEmpty()
  @IsString()
  walletCode: string;

  @IsOptional()
  @IsString()
  search: string;

  @IsOptional()
  @IsInt()
  searchID: number;
}

export class FetchFilterCodeDto{
  @IsOptional()
  @IsString()
  search: string;
}