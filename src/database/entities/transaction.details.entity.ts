import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { TransactionDetailBillsPayment } from "./transaction.detail.bills.payment.entity";
import { TransactionHeader } from "./transaction.header.entity";
import { Wallet } from "./wallet.entity";
import { Ledger } from "./ledger.entity";
import { Institution } from "./institution.entity";
import { Aggregator } from "./aggregator.entity";
import { InstaPayTransactionLogs } from "./instapay.transaction.logs.entity";
import { BulkDisbursementItems } from "./bulk.disbursement.item.entity";
import { RunningBalance } from "./running.balance.entity";

@Index("PK_TransactionDetails", ["id"], { unique: true })
@Entity("TransactionDetails", { schema: "dbo" })
export class TransactionDetails {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", {
    name: "TransactionReferenceNumber",
    nullable: true,
    length: 150,
  })
  transactionReferenceNumber: string | null;

  @Column("varchar", {
    name: "IntegratorReferenceNumber",
    nullable: true,
    length: 150,
  })
  integratorReferenceNumber: string | null;

  @Column("varchar", {
    name: "AggregatorReferenceNumber",
    nullable: true,
    length: 150,
  })
  aggregatorReferenceNumber: string | null;

  @Column("bigint", { name: "TransactionAmount", nullable: true })
  transactionAmount: number | null;

  @Column("bigint", { name: "TransactionFee", nullable: true })
  transactionFee: number | null;

  @Column("text", { name: "OtherDetails", nullable: true })
  otherDetails: string | null;

  @Column("text", { name: "RequestPayloadToAggregator", nullable: true })
  requestPayloadToAggregator: string | null;

  @Column("text", { name: "ResponsePayloadFromAggregator", nullable: true })
  responsePayloadFromAggregator: string | null;
  
  @Column("varchar", {
    name: "MessageToRecipient",
    nullable: true,
    length: 150,
  })
  messageToRecipient: string | null;

  @Column("smallint", { name: "Status", nullable: true })
  status: number | null;

  @Column("varchar", { name: "Remarks", nullable: true, length: 255 })
  remarks: string | null;

  @Column("datetime", { name: "DateTimeCreated", nullable: true })
  dateTimeCreated: Date | null;

  @Column("datetime", { name: "DateTimeStatusUpdated", nullable: true })
  dateTimeStatusUpdated: Date | null;

  @OneToMany(() => Ledger, (ledger) => ledger.transaction)
  ledgers: Ledger[];

  @OneToOne(() => InstaPayTransactionLogs, (itp) => itp.transaction)
  instapay: InstaPayTransactionLogs;

  @OneToOne(() => BulkDisbursementItems, (bdi) => bdi.transactionDetails)
  @JoinColumn([{ name: "TransactionReferenceNumber", referencedColumnName: "transactionReferenceNumber" }])
  bulkDisbursementItem: BulkDisbursementItems;

  @OneToMany(
    () => TransactionDetailBillsPayment,
    (transactionDetailBillsPayment) =>
      transactionDetailBillsPayment.transactionDetails
  )
  transactionDetailBillsPayments: TransactionDetailBillsPayment[];

  @ManyToOne(
    () => TransactionHeader,
    (transactionHeader) => transactionHeader.transactionDetails
  )
  @JoinColumn([{ name: "BatchReferenceID", referencedColumnName: "id" }])
  batchReference: TransactionHeader;

  @Column("bigint", { name: "BatchReferenceID", nullable: true })
  batchReferenceId: number | null;

  @ManyToOne(() => Institution, (institution) => institution.transactionDetails)
  @JoinColumn([{ name: "InstitutionID", referencedColumnName: "id" }])
  institution: Institution;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: number | null;

  @ManyToOne(() => Aggregator, (aggregator) => aggregator.transactionDetails)
  @JoinColumn([{ name: "AggregatorID", referencedColumnName: "id" }])
  aggregator: Aggregator;

  @Column("bigint", { name: "AggregatorID", nullable: true })
  aggregatorId: number | null;

  @ManyToOne(() => Wallet, (wallet) => wallet.transactionDetails)
  @JoinColumn([{ name: "CreditToWalletID", referencedColumnName: "id" }])
  creditToWallet: Wallet;

  @Column("bigint", { name: "CreditToWalletID", nullable: true })
  creditToWalletId: number | null;

  @ManyToOne(() => Wallet, (wallet) => wallet.transactionDetails2)
  @JoinColumn([{ name: "DebitFromWalletID", referencedColumnName: "id" }])
  debitFromWallet: Wallet;

  @Column("bigint", { name: "DebitFromWalletID", nullable: true })
  debitFromWalletId: number | null;

  @OneToMany(
    () => RunningBalance,
    (runningBalance) =>
      runningBalance.transactionDetails
  )
  runningBalance: RunningBalance[];
}
