import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("InstitutionAggregator_pkey", ["id"], { unique: true })
@Entity("InstitutionAggregator", { schema: "public" })
export class InstitutionAggregator {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: string | null;

  @Column("bigint", { name: "AggregatorID", nullable: true })
  aggregatorId: string | null;

  @Column("character varying", { name: "Lo", nullable: true, length: 1000 })
  lo: string | null;

  @Column("character varying", {
    name: "SecondaryLo",
    nullable: true,
    length: 1000,
  })
  secondaryLo: string | null;

  @Column("character varying", {
    name: "AggregatorGivenCode",
    nullable: true,
    length: 100,
  })
  aggregatorGivenCode: string | null;

  @Column("boolean", { name: "IsPrimaryAggregator", nullable: true })
  isPrimaryAggregator: boolean | null;

  @Column("integer", { name: "OrderOfPreference", nullable: true })
  orderOfPreference: number | null;

  @Column("integer", { name: "Status", nullable: true })
  status: number | null;
}
