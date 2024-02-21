import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { TransactionDetails } from "./transaction.details.entity";
import { Tender } from "./tender.entity";
import { Wallet } from "./wallet.entity";
import { TransactionCode } from "./transaction.code.entity";

@Index("IX_transaction", ["batchReferenceNumber"], { unique: true })
@Index("ix_TransactionHeader_TransactionCodeID", ["transactionCodeId"], {})
@Index(
  "IX_TransactionHeader_TransactionDate",
  ["transactionCodeId", "applicationId", "transactionDate"],
  {}
)
@Index(
  "ix_TransactionHeaderAppID",
  [
    "transactionCodeId",
    "transactionDate",
    "applicationId",
    "debitFromWalletId",
  ],
  {}
)
@Index("PK_transaction", ["batchReferenceId"], { unique: true })
@Entity("TransactionHeader", { schema: "dbo", database: "TraxionPayCoreDB" })
export class TransactionHeader {
  @PrimaryGeneratedColumn({ type: "bigint", name: "BatchReferenceID" })
  batchReferenceId: string;

  @Column("varchar", {
    name: "BatchReferenceNumber",
    nullable: true,
    unique: true,
    length: 30,
  })
  batchReferenceNumber: string | null;

  @Column("int", { name: "TransactionCodeID", nullable: true })
  transactionCodeId: number | null;

  @Column("bigint", { name: "DebitFromWalletID", nullable: true })
  debitFromWalletId: string | null;

  @Column("int", { name: "Status", nullable: true, default: () => "(0)" })
  status: number | null;

  @Column("int", { name: "ApplicationID", nullable: true })
  applicationId: number | null;

  @Column("int", { name: "TotalNumberOfItems", nullable: true })
  totalNumberOfItems: number | null;

  @Column("int", { name: "TotalNumberOfItemsSuccess", nullable: true })
  totalNumberOfItemsSuccess: number | null;

  @Column("date", {
    name: "TransactionDate",
    nullable: true,
    default: () => "getdate()",
  })
  transactionDate: Date | null;

  @Column("datetime", {
    name: "DateTimeCreated",
    nullable: true,
    default: () => "getdate()",
  })
  dateTimeCreated: Date | null;

  @Column("datetime", { name: "DateTimeModified", nullable: true })
  dateTimeModified: Date | null;

  @Column("varchar", { name: "CreatedBy", nullable: true, length: 128 })
  createdBy: string | null;

  @Column("varchar", { name: "ModifiedBy", nullable: true, length: 128 })
  modifiedBy: string | null;

  @Column("text", { name: "RequestPayload", nullable: true })
  requestPayload: string | null;

  @Column("text", { name: "ResponsePayload", nullable: true })
  responsePayload: string | null;

  @Column("varchar", { name: "TransactionGUID", nullable: true, length: 250 })
  transactionGuid: string | null;

  @Column("nvarchar", { name: "TransactionDetails", nullable: true })
  transactionDetails: string | null;

  @Column("varchar", { name: "Remarks", nullable: true, length: 500 })
  remarks: string | null;

  @OneToMany(
    () => TransactionDetails,
    (transactionDetails) => transactionDetails.batchReference
  )
  transactionDetails2: TransactionDetails[];

  @ManyToOne(() => Tender, (tender) => tender.transactionHeaders)
  @JoinColumn([{ name: "TenderID", referencedColumnName: "tenderId" }])
  tender: Tender;

  @ManyToOne(() => Wallet, (wallet) => wallet.transactionHeaders)
  @JoinColumn([{ name: "DebitFromWalletID", referencedColumnName: "walletId" }])
  debitFromWallet: Wallet;

  @ManyToOne(
    () => TransactionCode,
    (transactionCode) => transactionCode.transactionHeaders
  )
  @JoinColumn([
    { name: "TransactionCodeID", referencedColumnName: "transactionCodeId" },
  ])
  transactionCode: TransactionCode;
}
