import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { BrandCategory } from "./brand.category.entity";

@Index("PK_BrandType", ["id"], { unique: true })
@Entity("BrandType", { schema: "dbo" })
export class BrandType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @OneToMany(() => BrandCategory, (brandCategory) => brandCategory.brandType)
  brandCategories: BrandCategory[];
}
