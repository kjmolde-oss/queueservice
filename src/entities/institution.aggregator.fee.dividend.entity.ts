import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Institution } from "./institution.entity";
import { Aggregator } from "./aggregator.entity";

@Index("PK_InstitituionAggregatorFeeDividend", ["id"], { unique: true })
@Entity("InstitutionAggregatorFeeDividend", { schema: "dbo", database: "TraxionPayCoreDB" })
export class InstitutionAggregatorFeeDividend {
  @PrimaryGeneratedColumn({ type: "int", name: "ID" })
  id: number;

  @Column("float", {
    name: "FeeDividendToTraxionPay",
    nullable: true,
    precision: 53,
  })
  feeDividendToTraxionPay: number | null;

  @Column("float", {
    name: "FeeDividendToAggregator",
    nullable: true,
    precision: 53,
  })
  feeDividendToAggregator: number | null;

  @ManyToOne(
    () => Institution,
    (institution) => institution.institutionAggregatorFeeDividends
  )
  @JoinColumn([
    { name: "InstitutionID", referencedColumnName: "institutionId" },
  ])
  institution: Institution;

  /*
  @ManyToOne(
    () => Aggregator,
    (aggregator) => aggregator.institutionAggregatorFeeDividends
  )
  @JoinColumn([{ name: "AggregatorID", referencedColumnName: "aggregatorId" }])
  aggregator: Aggregator;
  */
}
