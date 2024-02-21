import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { TransactionCode } from "./transaction.code.entity";

@Index(
  "IX_MerchantTransactionFee_MerchantID_InstitutionID_AggregatorID",
  ["merchantId", "institutionId", "aggregatorId"],
  {}
)
@Index("PK_MerchantTransactionFee", ["merchantFeeId"], { unique: true })
@Entity("MerchantTransactionFee", { schema: "dbo", database: "TraxionPayCoreDB" })
export class MerchantTransactionFee {
  @PrimaryGeneratedColumn({ type: "int", name: "MerchantFeeID" })
  merchantFeeId: number;

  @Column("int", { name: "MerchantID", nullable: true })
  merchantId: number | null;

  @Column("int", { name: "InstitutionID", nullable: true })
  institutionId: number | null;

  @Column("int", { name: "AggregatorID", nullable: true })
  aggregatorId: number | null;

  @Column("money", { name: "Floor", nullable: true })
  floor: number | null;

  @Column("money", { name: "Ceiling", nullable: true })
  ceiling: number | null;

  @Column("money", { name: "FeeAmount", nullable: true })
  feeAmount: number | null;

  @Column("decimal", {
    name: "AddOnFee",
    nullable: true,
    precision: 16,
    scale: 4,
    default: () => "(0)",
  })
  addOnFee: number | null;

  @Column("int", { name: "FeeType", nullable: true })
  feeType: number | null;

  @Column("money", {
    name: "SplitFeeToTpay",
    nullable: true,
    default: () => "(1)",
  })
  splitFeeToTpay: number | null;

  @Column("int", {
    name: "FeeProcessType",
    nullable: true,
    default: () => "(1)",
  })
  feeProcessType: number | null;

  @Column("int", {
    name: "VersionNumber",
    nullable: true,
    default: () => "(1)",
  })
  versionNumber: number | null;

  @ManyToOne(
    () => TransactionCode,
    (transactionCode) => transactionCode.merchantTransactionFees
  )
  @JoinColumn([
    { name: "TransactionCodeID", referencedColumnName: "transactionCodeId" },
  ])
  transactionCode: TransactionCode;
}
