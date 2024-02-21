import { IsBoolean, IsDefined, IsNotEmpty, IsNumber, IsObject, IsOptional, IsString } from "class-validator";

export class GenerateQrDto {
  @IsNotEmpty()
  @IsDefined()
  @IsString()
  walletCode: string;

  @IsNotEmpty()
  @IsDefined()
  @IsNumber()
  amount: number;

  @IsOptional()
  @IsNumber()
  state: number;

  @IsOptional()
  @IsString()
  referenceLabel: string;

  @IsOptional()
  @IsObject()
  data: object;

  @IsOptional()
  @IsBoolean()
  isV2: boolean;
}