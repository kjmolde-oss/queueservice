import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Ledger } from "./ledger.entity";
import { TransactionDetailBillsPayment } from "./transaction.detail.bills.payment.entity";
import { TransactionHeader } from "./transaction.header.entity";
import { Aggregator } from "./aggregator.entity";
import { Wallet } from "./wallet.entity";

@Index(
  "index_TransactionDetails",
  ["batchReferenceId", "transactionStatusId", "transactionReferenceNumber"],
  {}
)
@Index(
  "IX_TransactionDetails_AggregatorReferenceNumber",
  ["aggregatorReferenceNumber"],
  {}
)
@Index(
  "IX_TransactionDetails_MerchantReferenceNumber",
  ["merchantReferenceNumber"],
  {}
)
@Index(
  "IX_TransactionDetails_MerchantReferenceNumber2",
  ["merchantReferenceNumber2"],
  {}
)
@Index(
  "IX_TransactionReferenceNumber",
  [
    "batchReferenceId",
    "creditToWalletId",
    "transactionStatusId",
    "transactionReferenceNumber",
  ],
  {}
)
@Index("PK_TransactionDetails", ["transactionId"], { unique: true })
@Index(
  "X_TransactionDetails_BatchReferenceID_CreditToWalletID",
  [
    "itemNumber",
    "amount",
    "feeChargedToCustomer",
    "batchReferenceId",
    "creditToWalletId",
  ],
  {}
)
@Index(
  "X_TransactionDetails_TransactionReferenceNumber",
  ["transactionReferenceNumber"],
  {}
)
@Entity("TransactionDetails", { schema: "dbo", database: "TraxionPayCoreDB" })
export class TransactionDetails {
  @PrimaryGeneratedColumn({ type: "bigint", name: "TransactionID" })
  transactionId: string;

  @Column("bigint", { name: "BatchReferenceID", nullable: true })
  batchReferenceId: string | null;

  @Column("varchar", {
    name: "TransactionReferenceNumber",
    nullable: true,
    length: 50,
  })
  transactionReferenceNumber: string | null;

  @Column("int", { name: "ItemNumber", nullable: true })
  itemNumber: number | null;

  @Column("int", { name: "InstitutionID", nullable: true })
  institutionId: number | null;

  @Column("varchar", {
    name: "MerchantReferenceNumber",
    nullable: true,
    length: 100,
  })
  merchantReferenceNumber: string | null;

  @Column("varchar", {
    name: "MerchantReferenceNumber2",
    nullable: true,
    length: 50,
  })
  merchantReferenceNumber2: string | null;

  @Column("varchar", {
    name: "AggregatorReferenceNumber",
    nullable: true,
    length: 100,
  })
  aggregatorReferenceNumber: string | null;

  @Column("money", { name: "Amount", nullable: true, default: () => "(0)" })
  amount: number | null;

  @Column("bigint", { name: "CreditToWalletID", nullable: true })
  creditToWalletId: string | null;

  @Column("money", {
    name: "FeeChargedToCustomer",
    nullable: true,
    default: () => "(0)",
  })
  feeChargedToCustomer: number | null;

  @Column("money", {
    name: "FeePaidToAggregator",
    nullable: true,
    default: () => "(0)",
  })
  feePaidToAggregator: number | null;

  @Column("int", {
    name: "TransactionStatusID",
    nullable: true,
    default: () => "(0)",
  })
  transactionStatusId: number | null;

  @Column("nvarchar", { name: "OtherDetails", nullable: true, length: 4000 })
  otherDetails: string | null;

  @Column("nvarchar", {
    name: "RequestPayloadToAggregator",
    nullable: true,
    length: 4000,
  })
  requestPayloadToAggregator: string | null;

  @Column("varchar", { name: "StatusCode", nullable: true, length: 10 })
  statusCode: string | null;

  @Column("nvarchar", {
    name: "ResponsePayloadFromAggregator",
    nullable: true,
    length: 4000,
  })
  responsePayloadFromAggregator: string | null;

  @Column("decimal", {
    name: "AddonFee",
    nullable: true,
    precision: 18,
    scale: 4,
  })
  addonFee: number | null;

  @Column("decimal", {
    name: "MDRCreditedToTpay",
    nullable: true,
    precision: 18,
    scale: 4,
  })
  mdrCreditedToTpay: number | null;

  @Column("varchar", { name: "Remarks", nullable: true, length: 255 })
  remarks: string | null;

  @OneToMany(() => Ledger, (ledger) => ledger.transaction)
  ledgers: Ledger[];

  @OneToMany(
    () => TransactionDetailBillsPayment,
    (transactionDetailBillsPayment) => transactionDetailBillsPayment.transaction
  )
  transactionDetailBillsPayments: TransactionDetailBillsPayment[];

  @ManyToOne(
    () => TransactionHeader,
    (transactionHeader) => transactionHeader.transactionDetails2
  )
  @JoinColumn([
    { name: "BatchReferenceID", referencedColumnName: "batchReferenceId" },
  ])
  batchReference: TransactionHeader;

  /*
  @ManyToOne(() => Aggregator, (aggregator) => aggregator.transactionDetails)
  @JoinColumn([{ name: "AggregatorID", referencedColumnName: "aggregatorId" }])
  aggregator: Aggregator;
  */
  @ManyToOne(() => Wallet, (wallet) => wallet.transactionDetails)
  @JoinColumn([{ name: "CreditToWalletID", referencedColumnName: "walletId" }])
  creditToWallet: Wallet;
}
