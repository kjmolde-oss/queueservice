import { IsDefined, IsNotEmpty, IsString } from "class-validator";

export class QrPhCheckDto {
  @IsDefined()
  @IsNotEmpty()
  qr: string;

  @IsNotEmpty()
  @IsDefined()
  @IsString()
  walletCode: string;
}