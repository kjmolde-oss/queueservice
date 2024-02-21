import { IsOptional, IsString } from "class-validator";

export class ThirdPartyCashOutCheckStatusDto {
  @IsOptional()
  @IsString()
  referenceNumber: string;

  @IsOptional()
  @IsString()
  aggregatorReferenceNumber: string;

  @IsOptional()
  @IsString()
  scope: string;
}