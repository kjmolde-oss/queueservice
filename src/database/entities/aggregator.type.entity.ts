import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { AggregatorAggregatorType } from "./aggregator.aggregator.type.entity";

@Index("PK_AggregatorType", ["id"], { unique: true })
@Entity("AggregatorType", { schema: "dbo" })
export class AggregatorType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @OneToMany(
    () => AggregatorAggregatorType,
    (aggregatorAggregatorType) => aggregatorAggregatorType.aggregatorType
  )
  aggregatorAggregatorTypes: AggregatorAggregatorType[];
}
