import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { BrandCategory } from "./brand.category.entity";

@Index("PK_BrandType", ["brandTypeId"], { unique: true })
@Entity("BrandType", { schema: "dbo", database: "TraxionPayCoreDB" })
export class BrandType {
  @PrimaryGeneratedColumn({ type: "int", name: "BrandTypeID" })
  brandTypeId: number;

  @Column("varchar", { name: "Name", nullable: true, length: 50 })
  name: string | null;

  @OneToMany(() => BrandCategory, (brandCategory) => brandCategory.brandType)
  brandCategories: BrandCategory[];
}
