import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { ProductCategory } from "./product.category.entity";
import { Brand } from "./brand.entity";
import { EloadProviderPrefixes } from "./eload.provider.prefixes.entity";

@Index("PK_EloadProvider", ["id"], { unique: true })
@Entity("EloadProvider", { schema: "dbo" })
export class EloadProvider {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("int", { name: "NumberOfPrefixes", nullable: true })
  numberOfPrefixes: number | null;

  @ManyToOne(() => Brand, (brand) => brand.eloadProviders)
  @JoinColumn([{ name: "BrandID", referencedColumnName: "id" }])
  brand: Brand;

  @Column("bigint", { name: "BrandID", nullable: true })
  brandId: number | null;

  @ManyToOne(
    () => ProductCategory,
    (productCategory) => productCategory.eloadProviders
  )
  @JoinColumn([{ name: "ProductCategoryID", referencedColumnName: "id" }])
  productCategory: ProductCategory;

  @Column("bigint", { name: "ProductCategoryID", nullable: true })
  productCategoryId: number | null;

  @OneToMany(
    () => EloadProviderPrefixes,
    (eloadProviderPrefixes) => eloadProviderPrefixes.eloadProvider
  )
  eloadProviderPrefixes: EloadProviderPrefixes[];
}
