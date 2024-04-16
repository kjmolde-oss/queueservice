import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("Aggregator_AggregatorType_pkey", ["id"], { unique: true })
@Entity("Aggregator_AggregatorType", { schema: "public" })
export class AggregatorAggregatorType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "AggregatorID", nullable: true })
  aggregatorId: string | null;

  @Column("bigint", { name: "AggregatorTypeID", nullable: true })
  aggregatorTypeId: string | null;
}
