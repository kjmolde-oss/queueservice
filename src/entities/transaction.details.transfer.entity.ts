import { Column, Entity, Index } from "typeorm";

@Index("PK_transaction_details_transfers", ["id"], { unique: true })
@Entity("TransactionDetailsTransfer", { schema: "dbo", database: "TraxionPayCoreDB" })
export class TransactionDetailsTransfer {
  @Column("bigint", { primary: true, name: "Id" })
  id: string;

  @Column("varchar", {
    name: "TransactionReferenceNumber",
    nullable: true,
    length: 30,
  })
  transactionReferenceNumber: string | null;

  @Column("char", { name: "ItemNumber", nullable: true, length: 4 })
  itemNumber: string | null;

  @Column("varchar", {
    name: "AggregatorReferenceNumber",
    nullable: true,
    length: 100,
  })
  aggregatorReferenceNumber: string | null;

  @Column("int", { name: "AggregatorID", nullable: true })
  aggregatorId: number | null;

  @Column("varchar", {
    name: "DestinationInstitutionCode",
    nullable: true,
    length: 10,
  })
  destinationInstitutionCode: string | null;

  @Column("varchar", {
    name: "DebitFromWalletCode",
    nullable: true,
    length: 25,
  })
  debitFromWalletCode: string | null;

  @Column("varchar", { name: "CreditToWalletCode", nullable: true, length: 25 })
  creditToWalletCode: string | null;

  @Column("int", { name: "Status", nullable: true })
  status: number | null;

  @Column("int", { name: "Amount", nullable: true })
  amount: number | null;

  @Column("int", { name: "FeeChargedToCustomer", nullable: true })
  feeChargedToCustomer: number | null;

  @Column("int", { name: "FeeChargedToTraxion", nullable: true })
  feeChargedToTraxion: number | null;

  @Column("date", { name: "TransactionDate", nullable: true })
  transactionDate: Date | null;

  @Column("datetime", { name: "DateTimeCreated", nullable: true })
  dateTimeCreated: Date | null;

  @Column("datetime", { name: "DateTimeUpdated", nullable: true })
  dateTimeUpdated: Date | null;

  @Column("varchar", { name: "RequestPayload", nullable: true })
  requestPayload: string | null;

  @Column("varchar", { name: "ResponsePayload", nullable: true })
  responsePayload: string | null;
}
