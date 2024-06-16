import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Biller } from "./biller.entity";
import { BillerCategoryDto } from "src/dtos/biller.category.dto";

@Index("PK_BillerCategory", ["id"], { unique: true })
@Entity("BillerCategory", { schema: "dbo" })
export class BillerCategory {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @Column("varchar", { name: "Logo", nullable: true, length: 255 })
  logo: string | null;

  @OneToMany(() => Biller, (biller) => biller.billerCategory)
  billers: Biller[];

  toDto(): BillerCategoryDto {
    const record = new BillerCategoryDto();
    record.id = this.id;
    record.name = this.name;
    record.logo = this.logo;
    record.billers = this.billers;
    return record;
  }
}
