import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Product } from "./product.entity";
import { Brand } from "./brand.entity";
import { BrandType } from "./brand.type.entity";

@Index("PK_BrandCategory", ["id"], { unique: true })
@Entity("BrandCategory", { schema: "dbo" })
export class BrandCategory {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Name", nullable: true, length: 255 })
  name: string | null;

  @ManyToOne(() => Brand, (brand) => brand.brandCategories)
  @JoinColumn([{ name: "BrandID", referencedColumnName: "id" }])
  brand: Brand;

  @Column("bigint", { name: "BrandID", nullable: true })
  brandId: number | null;

  @ManyToOne(() => BrandType, (brandType) => brandType.brandCategories)
  @JoinColumn([{ name: "BrandTypeID", referencedColumnName: "id" }])
  brandType: BrandType;

  @Column("bigint", { name: "BrandTypeID", nullable: true })
  brandTypeId: number | null;

  @OneToMany(() => Product, (product) => product.brandCategory)
  products: Product[];
}
