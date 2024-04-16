import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("ApplicationTransactionFee_pkey", ["id"], { unique: true })
@Entity("ApplicationTransactionFee", { schema: "public" })
export class ApplicationTransactionFee {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "ApplicationID", nullable: true })
  applicationId: string | null;

  @Column("bigint", { name: "TransactionCodeID", nullable: true })
  transactionCodeId: string | null;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: string | null;

  @Column("bigint", { name: "AggregatorID", nullable: true })
  aggregatorId: string | null;

  @Column("integer", { name: "Floor", nullable: true })
  floor: number | null;

  @Column("integer", { name: "Ceiling", nullable: true })
  ceiling: number | null;

  @Column("integer", { name: "FeeAmount", nullable: true })
  feeAmount: number | null;

  @Column("integer", { name: "AddOnFee", nullable: true })
  addOnFee: number | null;

  @Column("bigint", { name: "FeeTypeID", nullable: true })
  feeTypeId: string | null;

  @Column("integer", { name: "SplitFeeToTpay", nullable: true })
  splitFeeToTpay: number | null;

  @Column("integer", { name: "FeeProcessType", nullable: true })
  feeProcessType: number | null;

  @Column("integer", { name: "VersionNumber", nullable: true })
  versionNumber: number | null;
}
