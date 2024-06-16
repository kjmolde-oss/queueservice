import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { ProductCategory } from "./product.category.entity";

@Index("PK_ProductType", ["id"], { unique: true })
@Entity("ProductType", { schema: "dbo" })
export class ProductType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @OneToMany(
    () => ProductCategory,
    (productCategory) => productCategory.productType
  )
  productCategories: ProductCategory[];
}
