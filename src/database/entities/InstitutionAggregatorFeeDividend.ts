import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("InstitutionAggregatorFeeDividend_pkey", ["id"], { unique: true })
@Entity("InstitutionAggregatorFeeDividend", { schema: "public" })
export class InstitutionAggregatorFeeDividend {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: string | null;

  @Column("bigint", { name: "AggregatorID", nullable: true })
  aggregatorId: string | null;

  @Column("integer", { name: "FeeDividendToTraxionPay", nullable: true })
  feeDividendToTraxionPay: number | null;

  @Column("integer", { name: "FeeDividendToAggregator", nullable: true })
  feeDividendToAggregator: number | null;
}
