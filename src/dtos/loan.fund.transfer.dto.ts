import { Type } from "class-transformer";
import { IsDefined, IsIn, IsNotEmpty, IsNumber, IsString } from "class-validator";

export class LoanFundTransferDto {
  @IsNotEmpty()
  @IsDefined()
  @IsNumber()
  applicationId: number;

  @IsNotEmpty()
  @IsDefined()
  @IsString()
  userCode: string;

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
  @Type(() => Object) // Use @Type() to specify expected class
  transactionDetails: object;
}