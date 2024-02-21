import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { ProductCategory } from "./product.category.entity";

@Index("PK_ProductType", ["productTypeId"], { unique: true })
@Entity("ProductType", { schema: "dbo", database: "TraxionPayCoreDB" })
export class ProductType {
  @PrimaryGeneratedColumn({ type: "int", name: "ProductTypeID" })
  productTypeId: number;

  @Column("varchar", { name: "Name", nullable: true, length: 255 })
  name: string | null;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @OneToMany(
    () => ProductCategory,
    (productCategory) => productCategory.productType
  )
  productCategories: ProductCategory[];
}
