import { Column, Entity, Index, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { BillerCategoryDto } from "../dtos/biller.category.dto";
import { BillerCategoryInput } from "../inputs/biller.category.input";
import { Biller } from "./biller.entity";

@Index("PK_biller_type", ["billerCategoryId"], { unique: true })
@Entity("BillerCategory", { schema: "dbo", database: "TraxionPayCoreDB" })
export class BillerCategory {

  @PrimaryGeneratedColumn({ type: "int", name: "BillerCategoryID" })
  billerCategoryId: number;

  @Column("varchar", { name: "Name", nullable: true, length: 50 })
  name: string | null;

  @Column("varchar", { name: "Logo", nullable: true, length: 255 })
  logo: string | null;

  @OneToMany(() => Biller, (biller) => biller.billerCategory)
  billers: Biller[];
  
  // Convenience Methods 
  toDto(): BillerCategoryDto {
    const record = new BillerCategoryDto();
    record.billerCategoryId = this.billerCategoryId;
    record.name = this.name;
    record.logo = this.logo;
    record.billers = this.billers;
    return record;
  }

  populateFromInput(input: BillerCategoryInput) {
    this.name = input.name;
    this.logo = input.logo;
  }
}