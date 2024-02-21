import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Product } from "./product.entity";

@Index("PK_ProductAggregator", ["productAggregatorId"], { unique: true })
@Entity("ProductAggregator", { schema: "dbo", database: "TraxionPayCoreDB" })
export class ProductAggregator {
  @PrimaryGeneratedColumn({ type: "int", name: "ProductAggregatorID" })
  productAggregatorId: number;

  @Column("varchar", { name: "Name", nullable: true, length: 255 })
  name: string | null;

  @Column("int", { name: "AggregatorID", nullable: true })
  aggregatorId: number | null;

  @OneToMany(() => Product, (product) => product.productAggregator)
  products: Product[];
}
