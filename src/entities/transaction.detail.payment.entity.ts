import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PK_transaction_details", ["id"], { unique: true })
@Entity("TransactionDetailPayment", { schema: "dbo", database: "TraxionPayCoreDB" })
export class TransactionDetailPayment {
  @PrimaryGeneratedColumn({ type: "bigint", name: "Id" })
  id: string;

  @Column("varchar", {
    name: "TransactionReferenceNumber",
    nullable: true,
    length: 30,
  })
  transactionReferenceNumber: string | null;

  @Column("char", { name: "ItemNumber", nullable: true, length: 4 })
  itemNumber: string | null;

  @Column("int", { name: "ProductCategoryID", nullable: true })
  productCategoryId: number | null;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @Column("int", { name: "Amount", nullable: true })
  amount: number | null;

  @Column("int", { name: "Quantity", nullable: true })
  quantity: number | null;

  @Column("varchar", {
    name: "DebitFromWalletCode",
    nullable: true,
    length: 25,
  })
  debitFromWalletCode: string | null;

  @Column("varchar", { name: "CreditToWalletCode", nullable: true, length: 25 })
  creditToWalletCode: string | null;

  @Column("decimal", {
    name: "MDRApplied",
    nullable: true,
    precision: 5,
    scale: 2,
  })
  mdrApplied: number | null;

  @Column("int", { name: "TransactionFee", nullable: true })
  transactionFee: number | null;

  @Column("int", { name: "VATAmount", nullable: true })
  vatAmount: number | null;

  @Column("varchar", { name: "RequestPayload", nullable: true })
  requestPayload: string | null;

  @Column("varchar", { name: "ResponsePayload", nullable: true })
  responsePayload: string | null;
}
