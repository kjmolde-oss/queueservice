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
import { Aggregator } from "./aggregator.entity";

@Index("PK_ProductAggregator", ["id"], { unique: true })
@Entity("ProductAggregator", { schema: "dbo" })
export class ProductAggregator {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @OneToMany(() => Product, (product) => product.productAggregator)
  products: Product[];

  @ManyToOne(() => Aggregator, (aggregator) => aggregator.productAggregators)
  @JoinColumn([{ name: "AggregatorID", referencedColumnName: "id" }])
  aggregator: Aggregator;

  @Column("bigint", { name: "AggregatorID", nullable: true })
  aggregatorId: number | null;
}
