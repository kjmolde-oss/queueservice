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
import { InstitutionAggregator } from 'src/database/entities/InstitutionAggregator';

export class ThirdPartyDto {

  @IsNumber()
  thirdPartyCostId: number;

  @IsNumber()
  floor: number;

  @IsNumber()
  ceiling: number;

  @IsNumber()
  feeAmount: number;

  feeType: number;

  @IsNumber()
  productId:number;

  @IsNumber()
  versionNumber:number;

  institutionAggregator: InstitutionAggregator;
}