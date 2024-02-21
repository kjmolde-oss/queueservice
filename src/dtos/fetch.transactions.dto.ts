import {
  IsDefined,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';
import { GenericFetchDto } from './generic.fetch.dto';

export class FetchTransactionsDto extends GenericFetchDto {
  @IsOptional()
  @IsString()
  transactionCode: string;

  @IsOptional()
  @IsNumber()
  transactionStatusId: number;
}
