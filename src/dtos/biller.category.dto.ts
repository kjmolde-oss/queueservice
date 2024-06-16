import { Biller } from "src/database/entities/biller.entity";


export class BillerCategoryDto {
  id: number;
  name: string;
  logo: string;
  billers: Biller[]
}
