import { Biller } from "src/database/entities/Biller";

export class BillerCategoryDto {
  billerCategoryId: number;
  name: string;
  logo: string;
  billers: Biller[]
}
