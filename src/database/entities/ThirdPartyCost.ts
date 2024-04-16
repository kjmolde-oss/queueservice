import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("ThirdPartyCost_pkey", ["id"], { unique: true })
@Entity("ThirdPartyCost", { schema: "public" })
export class ThirdPartyCost {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "InstitutionAggregatorID", nullable: true })
  institutionAggregatorId: string | null;

  @Column("integer", { name: "Floor", nullable: true })
  floor: number | null;

  @Column("integer", { name: "Ceiling", nullable: true })
  ceiling: number | null;

  @Column("integer", { name: "FeeAmount", nullable: true })
  feeAmount: number | null;

  @Column("integer", { name: "FeeType", nullable: true })
  feeType: number | null;

  @Column("bigint", { name: "ProductID", nullable: true })
  productId: string | null;

  @Column("integer", { name: "VersionNumber", nullable: true })
  versionNumber: number | null;
}
