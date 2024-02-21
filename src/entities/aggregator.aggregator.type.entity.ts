import {
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Aggregator } from "./aggregator.entity";
import { AggregatorType } from "./aggregator.type.entity";

@Index("PK_aggregator_aggregator_type", ["id"], { unique: true })
@Entity("Aggregator_AggregatorType", { schema: "dbo", database: "TraxionPayCoreDB" })
export class AggregatorAggregatorType {
  @PrimaryGeneratedColumn({ type: "int", name: "ID" })
  id: number;

  /*
  @ManyToOne(
    () => Aggregator,
    (aggregator) => aggregator.aggregatorAggregatorTypes
  )
  @JoinColumn([{ name: "AggregatorID", referencedColumnName: "aggregatorId" }])
  aggregator: Aggregator;

  @ManyToOne(
    () => AggregatorType,
    (aggregatorType) => aggregatorType.aggregatorAggregatorTypes
  )
  @JoinColumn([
    { name: "AggregatorTypeID", referencedColumnName: "aggregatorTypeId" },
  ])
  aggregatorType: AggregatorType;
  */
}
