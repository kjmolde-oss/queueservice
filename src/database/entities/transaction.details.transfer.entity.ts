import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Aggregator } from "./aggregator.entity";

@Index("PK_TransactionDetailsTransfer", ["id"], { unique: true })
@Entity("TransactionDetailsTransfer", { schema: "dbo" })
export class TransactionDetailsTransfer {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", {
    name: "TransactionReferenceNumber",
    nullable: true,
    length: 150,
  })
  transactionReferenceNumber: string | null;

  @Column("char", { name: "ItemNumber", nullable: true, length: 4 })
  itemNumber: string | null;

  @Column("varchar", {
    name: "AggregatorReferenceNumber",
    nullable: true,
    length: 150,
  })
  aggregatorReferenceNumber: string | null;

  @Column("varchar", {
    name: "DestinationInstitutionCode",
    nullable: true,
    length: 100,
  })
  destinationInstitutionCode: string | null;

  @Column("varchar", {
    name: "DebitFromWalletCode",
    nullable: true,
    length: 100,
  })
  debitFromWalletCode: string | null;

  @Column("varchar", {
    name: "CreditToWalletCode",
    nullable: true,
    length: 100,
  })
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

  @Column("datetime", { name: "DATETIMECreated", nullable: true })
  datetimeCreated: Date | null;

  @Column("datetime", { name: "DATETIMEUpdated", nullable: true })
  datetimeUpdated: Date | null;

  @Column("text", { name: "RequestPayload", nullable: true })
  requestPayload: string | null;

  @Column("text", { name: "ResponsePayload", nullable: true })
  responsePayload: string | null;

  @ManyToOne(
    () => Aggregator,
    (aggregator) => aggregator.transactionDetailsTransfers
  )
  @JoinColumn([{ name: "AggregatorID", referencedColumnName: "id" }])
  aggregator: Aggregator;

  @Column("bigint", { name: "AggregatorID", nullable: true })
  aggregatorId: number | null;
}
