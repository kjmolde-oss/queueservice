import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("ProductAggregator_pkey", ["id"], { unique: true })
@Entity("ProductAggregator", { schema: "public" })
export class ProductAggregator {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "Name", nullable: true, length: 255 })
  name: string | null;

  @Column("bigint", { name: "AggregatorID", nullable: true })
  aggregatorId: string | null;
}
