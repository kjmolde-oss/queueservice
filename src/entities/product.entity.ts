import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { ProductAggregator } from "./product.aggregator.entity";
import { BrandCategory } from "./brand.category.entity";
import { ProductCategory } from "./product.category.entity";
import { ProductTransactionFee } from "./product.transaction.fee.entity";

@Index("PK_Product", ["productId"], { unique: true })
@Entity("Product", { schema: "dbo", database: "TraxionPayCoreDB" })
export class Product {
  @PrimaryGeneratedColumn({ type: "int", name: "ProductID" })
  productId: number;

  @Column("varchar", { name: "ProductCode", nullable: true, length: 255 })
  productCode: string | null;

  @Column("varchar", { name: "Name1", nullable: true, length: 255 })
  name1: string | null;

  @Column("money", { name: "Amount", nullable: true })
  amount: number | null;

  @Column("varchar", { name: "Name3", nullable: true, length: 255 })
  name3: string | null;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @Column("varchar", { name: "Name2", nullable: true, length: 50 })
  name2: string | null;

  @Column("int", { name: "IsActive", nullable: true })
  isActive: number | null;

  @ManyToOne(
    () => ProductAggregator,
    (productAggregator) => productAggregator.products
  )
  @JoinColumn([
    {
      name: "ProductAggregatorID",
      referencedColumnName: "productAggregatorId",
    },
  ])
  productAggregator: ProductAggregator;

  @ManyToOne(() => BrandCategory, (brandCategory) => brandCategory.products)
  @JoinColumn([
    { name: "BrandCategoryID", referencedColumnName: "brandCategoryId" },
  ])
  brandCategory: BrandCategory;

  @ManyToOne(
    () => ProductCategory,
    (productCategory) => productCategory.products
  )
  @JoinColumn([
    { name: "ProductCategoryID", referencedColumnName: "productCategoryId" },
  ])
  productCategory: ProductCategory;

  @OneToMany(
    () => ProductTransactionFee,
    (productTransactionFee) => productTransactionFee.product
  )
  productTransactionFees: ProductTransactionFee[];
}
