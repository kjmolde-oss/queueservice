import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("TransactionDetailsTransfer_pkey", ["id"], { unique: true })
@Entity("TransactionDetailsTransfer", { schema: "public" })
export class TransactionDetailsTransfer {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "TransactionReferenceNumber",
    nullable: true,
    length: 30,
  })
  transactionReferenceNumber: string | null;

  @Column("character", { name: "ItemNumber", nullable: true, length: 4 })
  itemNumber: string | null;

  @Column("character varying", {
    name: "AggregatorReferenceNumber",
    nullable: true,
    length: 100,
  })
  aggregatorReferenceNumber: string | null;

  @Column("bigint", { name: "AggregatorID", nullable: true })
  aggregatorId: string | null;

  @Column("character varying", {
    name: "DestinationInstitutionCode",
    nullable: true,
    length: 10,
  })
  destinationInstitutionCode: string | null;

  @Column("character varying", {
    name: "DebitFromWalletCode",
    nullable: true,
    length: 100,
  })
  debitFromWalletCode: string | null;

  @Column("character varying", {
    name: "CreditToWalletCode",
    nullable: true,
    length: 100,
  })
  creditToWalletCode: string | null;

  @Column("integer", { name: "Status", nullable: true })
  status: number | null;

  @Column("integer", { name: "Amount", nullable: true })
  amount: number | null;

  @Column("integer", { name: "FeeChargedToCustomer", nullable: true })
  feeChargedToCustomer: number | null;

  @Column("integer", { name: "FeeChargedToTraxion", nullable: true })
  feeChargedToTraxion: number | null;

  @Column("date", { name: "TransactionDate", nullable: true })
  transactionDate: string | null;

  @Column("time without time zone", { name: "DATETIMECreated", nullable: true })
  datetimeCreated: string | null;

  @Column("time without time zone", { name: "DATETIMEUpdated", nullable: true })
  datetimeUpdated: string | null;

  @Column("text", { name: "RequestPayload", nullable: true })
  requestPayload: string | null;

  @Column("text", { name: "ResponsePayload", nullable: true })
  responsePayload: string | null;
}
