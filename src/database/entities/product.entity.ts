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
import { ProductAggregator } from "./product.aggregator.entity";
import { ThirdPartyCost } from "./third.party.cost.entity";
import { BrandCategory } from "./brand.category.entity";

@Index("PK_Product", ["id"], { unique: true })
@Entity("Product", { schema: "dbo" })
export class Product {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "ProductCode", nullable: true, length: 50 })
  productCode: string | null;

  @Column("varchar", { name: "Name", nullable: true, length: 255 })
  name: string | null;

  @Column("int", { name: "Amount", nullable: true })
  amount: number | null;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @Column("bit", { name: "IsActive", nullable: true })
  isActive: boolean | null;

  @ManyToOne(
    () => ProductCategory,
    (productCategory) => productCategory.products
  )
  @JoinColumn([{ name: "ProductCategoryID", referencedColumnName: "id" }])
  productCategory: ProductCategory;

  @Column("bigint", { name: "ProductCategoryID", nullable: true })
  productCategoryId: number | null;

  @ManyToOne(() => BrandCategory, (brandCategory) => brandCategory.products)
  @JoinColumn([{ name: "BrandCategoryID", referencedColumnName: "id" }])
  brandCategory: BrandCategory;

  @Column("bigint", { name: "BrandCategoryID", nullable: true })
  brandCategoryId: number | null;

  @ManyToOne(
    () => ProductAggregator,
    (productAggregator) => productAggregator.products
  )
  @JoinColumn([{ name: "ProductAggregatorID", referencedColumnName: "id" }])
  productAggregator: ProductAggregator;

  @Column("bigint", { name: "ProductAggregatorID", nullable: true })
  productAggregatorId: number | null;

  @OneToMany(() => ThirdPartyCost, (thirdPartyCost) => thirdPartyCost.product)
  thirdPartyCosts: ThirdPartyCost[];
}
