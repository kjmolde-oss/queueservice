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
import { Institution } from 'src/database/entities/institution.entity';

export class  InstitutionDto {

  institutionAggregatorId: number;
  institutionId: number;
  aggregatorId: number;
  logo: string;
  secondaryLogo: string;
  aggregatorGivenCode: string;
  isPrimaryAggregator: number;
  orderOfPreference: number;
  status: number;
  institution : Institution;
}