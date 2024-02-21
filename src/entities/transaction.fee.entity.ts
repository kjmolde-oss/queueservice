import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { AdditiveFee } from "./additive.fee.entity";
import { TransactionCode } from "./transaction.code.entity";
import { Institution } from "./institution.entity";
import { Aggregator } from "./aggregator.entity";

@Index(
  "IX_TransactionFee_InstitutionID_AggregatorID",
  ["institutionId", "aggregatorId"],
  {}
)
@Index("PK_TransactionFee", ["feeId"], { unique: true })
@Entity("TransactionFee", { schema: "dbo", database: "TraxionPayCoreDB" })
export class TransactionFee {
  @PrimaryGeneratedColumn({ type: "int", name: "FeeID" })
  feeId: number;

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

  @Column("money", { name: "SplitFeeToTraxionPay", nullable: true })
  splitFeeToTraxionPay: number | null;

  @Column("int", {
    name: "FeeProcessType",
    nullable: true,
    default: () => "(1)",
  })
  feeProcessType: number | null;

  @Column("int", {
    name: "VersionNumber",
    nullable: true,
    default: () => "(0)",
  })
  versionNumber: number | null;

  /*
  @OneToMany(() => AdditiveFee, (additiveFee) => additiveFee.fee)
  additiveFees: AdditiveFee[];
  */

  @ManyToOne(
    () => TransactionCode,
    (transactionCode) => transactionCode.transactionFees
  )
  @JoinColumn([
    { name: "TransactionCodeID", referencedColumnName: "transactionCodeId" },
  ])
  transactionCode: TransactionCode;

  @ManyToOne(() => Institution, (institution) => institution.transactionFees)
  @JoinColumn([
    { name: "InstitutionID", referencedColumnName: "institutionId" },
  ])
  institution: Institution;

  /*
  @ManyToOne(() => Aggregator, (aggregator) => aggregator.transactionFees)
  @JoinColumn([{ name: "AggregatorID", referencedColumnName: "aggregatorId" }])
  aggregator: Aggregator;
  */
}
