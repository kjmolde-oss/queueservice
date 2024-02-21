import { Column, Entity, Index, OneToMany } from "typeorm";
import { AggregatorAggregatorType } from "./aggregator.aggregator.type.entity";

@Index("PK_aggregator_type", ["aggregatorTypeId"], { unique: true })
@Entity("AggregatorType", { schema: "dbo", database: "TraxionPayCoreDB" })
export class AggregatorType {
  @Column("int", { primary: true, name: "AggregatorTypeID" })
  aggregatorTypeId: number;

  @Column("varchar", { name: "Name", nullable: true, length: 50 })
  name: string | null;

  /*
  @OneToMany(
    () => AggregatorAggregatorType,
    (aggregatorAggregatorType) => aggregatorAggregatorType.aggregatorType
  )
  aggregatorAggregatorTypes: AggregatorAggregatorType[];
  */
}
