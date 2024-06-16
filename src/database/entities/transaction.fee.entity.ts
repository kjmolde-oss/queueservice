import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { TransactionCode } from "./transaction.code.entity";
import { Institution } from "./institution.entity";
import { Aggregator } from "./aggregator.entity";
import { Merchant } from "./merchant.entity";
import { Application } from "./application.entity";

@Index("PK_TransactionFee", ["id"], { unique: true })
@Entity("TransactionFee", { schema: "dbo" })
export class TransactionFee {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("int", { name: "Floor", nullable: true })
  floor: number | null;

  @Column("int", { name: "Ceiling", nullable: true })
  ceiling: number | null;

  @Column("int", { name: "FeeAmount", nullable: true })
  feeAmount: number | null;

  @Column("int", { name: "AddOnFee", nullable: true })
  addOnFee: number | null;

  @Column("int", { name: "FeeType", nullable: true })
  feeType: number | null;

  @Column("int", { name: "SplitFeeToTraxionPay", nullable: true })
  splitFeeToTraxionPay: number | null;

  @Column("int", { name: "FeeProcessType", nullable: true })
  feeProcessType: number | null;

  @Column("int", { name: "VersionNumber", nullable: true })
  versionNumber: number | null;

  @ManyToOne(
    () => TransactionCode,
    (transactionCode) => transactionCode.transactionFees
  )
  @JoinColumn([{ name: "TransactionCodeID", referencedColumnName: "id" }])
  transactionCode: TransactionCode;

  @Column("bigint", { name: "TransactionCodeID", nullable: true })
  transactionCodeId: number | null;

  @ManyToOne(() => Institution, (institution) => institution.transactionFees)
  @JoinColumn([{ name: "InstitutionID", referencedColumnName: "id" }])
  institution: Institution;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: number | null;

  @ManyToOne(() => Aggregator, (aggregator) => aggregator.transactionFees)
  @JoinColumn([{ name: "AggregatorID", referencedColumnName: "id" }])
  aggregator: Aggregator;

  @Column("bigint", { name: "AggregatorID", nullable: true })
  aggregatorId: number | null;

  @ManyToOne(() => Merchant, (merchant) => merchant.transactionFees)
  @JoinColumn([{ name: "MerchantID", referencedColumnName: "id" }])
  merchant: Merchant;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: number | null;

  @ManyToOne(() => Application, (application) => application.transactionFees)
  @JoinColumn([{ name: "ApplicationID", referencedColumnName: "id" }])
  application: Application;

  @Column("bigint", { name: "ApplicationID", nullable: true })
  applicationId: number | null;
}
