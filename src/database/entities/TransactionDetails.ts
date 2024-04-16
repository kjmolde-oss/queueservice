import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("TransactionDetails_pkey", ["id"], { unique: true })
@Entity("TransactionDetails", { schema: "public" })
export class TransactionDetails {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "BatchReferenceID", nullable: true })
  batchReferenceId: string | null;

  @Column("character varying", {
    name: "TransactionReferenceNumber",
    nullable: true,
    length: 50,
  })
  transactionReferenceNumber: string | null;

  @Column("integer", { name: "ItemNumber", nullable: true })
  itemNumber: number | null;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: string | null;

  @Column("bigint", { name: "AggregatorID", nullable: true })
  aggregatorId: string | null;

  @Column("character varying", {
    name: "MerchantReferenceNumber",
    nullable: true,
    length: 100,
  })
  merchantReferenceNumber: string | null;

  @Column("character varying", {
    name: "AggregatorReferenceNumber",
    nullable: true,
    length: 100,
  })
  aggregatorReferenceNumber: string | null;

  @Column("integer", { name: "TransactionAmount", nullable: true })
  transactionAmount: number | null;

  @Column("bigint", { name: "CreditToWalletID", nullable: true })
  creditToWalletId: string | null;

  @Column("bigint", { name: "DebitFromWalletID", nullable: true })
  debitFromWalletId: string | null;

  @Column("integer", { name: "TransactionFee", nullable: true })
  transactionFee: number | null;

  @Column("integer", { name: "AggregatorFee", nullable: true })
  aggregatorFee: number | null;

  @Column("bigint", { name: "Status", nullable: true })
  status: string | null;

  @Column("text", { name: "OtherDetails", nullable: true })
  otherDetails: string | null;

  @Column("text", { name: "RequestPayloadToAggregator", nullable: true })
  requestPayloadToAggregator: string | null;

  @Column("text", { name: "ResponsePayloadFromAggregator", nullable: true })
  responsePayloadFromAggregator: string | null;

  @Column("integer", { name: "AddonFee", nullable: true })
  addonFee: number | null;

  @Column("integer", { name: "MDRCreditedToTpay", nullable: true })
  mdrCreditedToTpay: number | null;

  @Column("character varying", { name: "Remarks", nullable: true, length: 255 })
  remarks: string | null;
}
