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

@Index("PK_InstitutionAggregatorFeeDividend", ["id"], { unique: true })
@Entity("InstitutionAggregatorFeeDividend", { schema: "dbo" })
export class InstitutionAggregatorFeeDividend {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("int", { name: "FeeDividendToTraxionPay", nullable: true })
  feeDividendToTraxionPay: number | null;

  @Column("int", { name: "FeeDividendToAggregator", nullable: true })
  feeDividendToAggregator: number | null;

  @ManyToOne(
    () => Institution,
    (institution) => institution.institutionAggregatorFeeDividends
  )
  @JoinColumn([{ name: "InstitutionID", referencedColumnName: "id" }])
  institution: Institution;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: number | null;

  @ManyToOne(
    () => Aggregator,
    (aggregator) => aggregator.institutionAggregatorFeeDividends
  )
  @JoinColumn([{ name: "AggregatorID", referencedColumnName: "id" }])
  aggregator: Aggregator;

  @Column("bigint", { name: "AggregatorID", nullable: true })
  aggregatorId: number | null;
}
