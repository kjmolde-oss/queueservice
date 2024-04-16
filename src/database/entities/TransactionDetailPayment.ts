import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("TransactionDetailPayment_pkey", ["id"], { unique: true })
@Entity("TransactionDetailPayment", { schema: "public" })
export class TransactionDetailPayment {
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

  @Column("bigint", { name: "ProductCateryID", nullable: true })
  productCateryId: string | null;

  @Column("character varying", {
    name: "Description",
    nullable: true,
    length: 255,
  })
  description: string | null;

  @Column("integer", { name: "Amount", nullable: true })
  amount: number | null;

  @Column("integer", { name: "Quantity", nullable: true })
  quantity: number | null;

  @Column("character varying", {
    name: "DebitFromWalletCode",
    nullable: true,
    length: 50,
  })
  debitFromWalletCode: string | null;

  @Column("character varying", {
    name: "CreditToWalletCode",
    nullable: true,
    length: 50,
  })
  creditToWalletCode: string | null;

  @Column("integer", { name: "MDRApplied", nullable: true })
  mdrApplied: number | null;

  @Column("integer", { name: "TransactionFee", nullable: true })
  transactionFee: number | null;

  @Column("integer", { name: "VATAmount", nullable: true })
  vatAmount: number | null;

  @Column("text", { name: "RequestPayload", nullable: true })
  requestPayload: string | null;

  @Column("text", { name: "ResponsePayload", nullable: true })
  responsePayload: string | null;
}
