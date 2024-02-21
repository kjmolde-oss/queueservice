import { IsDefined, IsNotEmpty, IsNumber, IsString } from "class-validator";

export class DeleteUserBankDto {
  @IsDefined()
  @IsNotEmpty()
  @IsString()
  walletCode: string;

  @IsDefined()
  @IsNotEmpty()
  @IsNumber()
  institutionId: number;

  @IsDefined()
  @IsNotEmpty()
  @IsString()
  accountNumber: string;
}