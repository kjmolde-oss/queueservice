import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Aggregator } from "./aggregator.entity";

@Index("PK_AdditiveFee", ["id"], { unique: true })
@Entity("AdditiveFee", { schema: "dbo" })
export class AdditiveFee {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("bigint", { name: "FeeID", nullable: true })
  feeId: string | null;

  @Column("int", { name: "Amount", nullable: true })
  amount: number | null;

  @ManyToOne(() => Aggregator, (aggregator) => aggregator.additiveFees)
  @JoinColumn([{ name: "AggregatorID", referencedColumnName: "id" }])
  aggregator: Aggregator;

  @Column("bigint", { name: "AggregatorID", nullable: true })
  aggregatorId: number | null;
}
