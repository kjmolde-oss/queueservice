import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { BrandType } from "./brand.type.entity";
import { Brand } from "./brand.entity";
import { Product } from "./product.entity";

@Index("PK_BrandCategory", ["brandCategoryId"], { unique: true })
@Entity("BrandCategory", { schema: "dbo", database: "TraxionPayCoreDB" })
export class BrandCategory {
  @PrimaryGeneratedColumn({ type: "int", name: "BrandCategoryID" })
  brandCategoryId: number;

  @Column("varchar", { name: "Name", nullable: true, length: 255 })
  name: string | null;

  @ManyToOne(() => BrandType, (brandType) => brandType.brandCategories)
  @JoinColumn([{ name: "BrandTypeID", referencedColumnName: "brandTypeId" }])
  brandType: BrandType;

  @ManyToOne(() => Brand, (brand) => brand.brandCategories)
  @JoinColumn([{ name: "BrandID", referencedColumnName: "brandId" }])
  brand: Brand;

  @OneToMany(() => Product, (product) => product.brandCategory)
  products: Product[];
}
