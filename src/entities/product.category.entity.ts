import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
} from "typeorm";
import { Product } from "./product.entity";
import { ProductType } from "./product.type.entity";

@Index("PK_product_category", ["productCategoryId"], { unique: true })
@Entity("ProductCategory", { schema: "dbo", database: "TraxionPayCoreDB" })
export class ProductCategory {
  @Column("int", { primary: true, name: "ProductCategoryID" })
  productCategoryId: number;

  @Column("varchar", { name: "Name", nullable: true, length: 50 })
  name: string | null;

  @OneToMany(() => Product, (product) => product.productCategory)
  products: Product[];

  @ManyToOne(() => ProductType, (productType) => productType.productCategories)
  @JoinColumn([
    { name: "ProductTypeID", referencedColumnName: "productTypeId" },
  ])
  productType: ProductType;
}
