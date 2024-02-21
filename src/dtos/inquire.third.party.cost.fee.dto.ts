import { IsDefined, IsNotEmpty, IsNumber } from "class-validator";

export class InquireThirdPartyCostFeeDto {
    @IsNotEmpty()
    @IsDefined()
    @IsNumber()
    institutionId: 1;
  
    @IsNotEmpty()
    @IsDefined()
    @IsNumber()
    aggregatorId: 1;
}