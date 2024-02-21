import { Biller } from "../entities/biller.entity";

export class BillerCategoryDto {
  billerCategoryId: number;
  name: string;
  logo: string;
  billers: Biller[]
}
