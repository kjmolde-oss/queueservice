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
  "IX_ApplicationTransactionFee_ApplicationID_InstitutionID_AggregatorID",
  ["applicationId", "institutionId", "aggregatorId"],
  {}
)
@Index("PK_ApplicationTransactionFee", ["applicationTransactionFeeId"], {
  unique: true,
})
@Entity("ApplicationTransactionFee", { schema: "dbo", database: "TraxionPayCoreDB" })
export class ApplicationTransactionFee {
  @PrimaryGeneratedColumn({ type: "int", name: "ApplicationTransactionFeeID" })
  applicationTransactionFeeId: number;

  @Column("int", { name: "ApplicationID", nullable: true })
  applicationId: number | null;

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

  @Column("money", { name: "SplitFeeToTpay", nullable: true })
  splitFeeToTpay: number | null;

  @Column("int", { name: "FeeProcessType", nullable: true })
  feeProcessType: number | null;

  @Column("int", { name: "VersionNumber", nullable: true })
  versionNumber: number | null;

  @ManyToOne(
    () => TransactionCode,
    (transactionCode) => transactionCode.applicationTransactionFees
  )
  @JoinColumn([
    { name: "TransactionCodeID", referencedColumnName: "transactionCodeId" },
  ])
  transactionCode: TransactionCode;
}
