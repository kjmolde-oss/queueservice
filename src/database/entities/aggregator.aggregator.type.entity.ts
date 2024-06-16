import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Aggregator } from "./aggregator.entity";
import { AggregatorType } from "./aggregator.type.entity";

@Index("PK_Aggregator_AggregatorType", ["id"], { unique: true })
@Entity("Aggregator_AggregatorType", { schema: "dbo" })
export class AggregatorAggregatorType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @ManyToOne(
    () => Aggregator,
    (aggregator) => aggregator.aggregatorAggregatorTypes
  )
  @JoinColumn([{ name: "AggregatorID", referencedColumnName: "id" }])
  aggregator: Aggregator;

  @Column("bigint", { name: "AggregatorID", nullable: true })
  aggregatorId: number | null;

  @ManyToOne(
    () => AggregatorType,
    (aggregatorType) => aggregatorType.aggregatorAggregatorTypes
  )
  @JoinColumn([{ name: "AggregatorTypeID", referencedColumnName: "id" }])
  aggregatorType: AggregatorType;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: number | null;
}
