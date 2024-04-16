import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("ProductTransactionFee_pkey", ["id"], { unique: true })
@Entity("ProductTransactionFee", { schema: "public" })
export class ProductTransactionFee {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "ProductID", nullable: true })
  productId: string | null;

  @Column("integer", { name: "Floor", nullable: true })
  floor: number | null;

  @Column("integer", { name: "Ceiling", nullable: true })
  ceiling: number | null;

  @Column("integer", { name: "FeeAmount", nullable: true })
  feeAmount: number | null;

  @Column("integer", { name: "FeeType", nullable: true })
  feeType: number | null;

  @Column("integer", { name: "SplitFeeToTpay", nullable: true })
  splitFeeToTpay: number | null;

  @Column("integer", { name: "FeeProcessType", nullable: true })
  feeProcessType: number | null;

  @Column("integer", { name: "VersionNumber", nullable: true })
  versionNumber: number | null;
}
