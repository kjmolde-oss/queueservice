import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("BrandRevenue_pkey", ["id"], { unique: true })
@Entity("BrandRevenue", { schema: "public" })
export class BrandRevenue {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "BrandID", nullable: true })
  brandId: string | null;

  @Column("integer", { name: "Floor", nullable: true })
  floor: number | null;

  @Column("integer", { name: "Ceiling", nullable: true })
  ceiling: number | null;

  @Column("integer", { name: "Revenue", nullable: true })
  revenue: number | null;

  @Column("integer", { name: "ConvenienceFee", nullable: true })
  convenienceFee: number | null;

  @Column("integer", { name: "FeeType", nullable: true })
  feeType: number | null;

  @Column("integer", { name: "SplitFeeToTraxionPay", nullable: true })
  splitFeeToTraxionPay: number | null;

  @Column("integer", { name: "FeeProcessType", nullable: true })
  feeProcessType: number | null;

  @Column("integer", { name: "VersionNumber", nullable: true })
  versionNumber: number | null;
}
