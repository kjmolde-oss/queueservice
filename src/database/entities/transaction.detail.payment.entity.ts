import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { ProductCategory } from "./product.category.entity";

@Index("PK_TransactionDetailPayment", ["id"], { unique: true })
@Entity("TransactionDetailPayment", { schema: "dbo" })
export class TransactionDetailPayment {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", {
    name: "TransactionReferenceNumber",
    nullable: true,
    length: 30,
  })
  transactionReferenceNumber: string | null;

  @Column("char", { name: "ItemNumber", nullable: true, length: 4 })
  itemNumber: string | null;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @Column("int", { name: "Amount", nullable: true })
  amount: number | null;

  @Column("int", { name: "Quantity", nullable: true })
  quantity: number | null;

  @Column("varchar", {
    name: "DebitFromWalletCode",
    nullable: true,
    length: 50,
  })
  debitFromWalletCode: string | null;

  @Column("varchar", { name: "CreditToWalletCode", nullable: true, length: 50 })
  creditToWalletCode: string | null;

  @Column("int", { name: "MDRApplied", nullable: true })
  mdrApplied: number | null;

  @Column("int", { name: "TransactionFee", nullable: true })
  transactionFee: number | null;

  @Column("int", { name: "VATAmount", nullable: true })
  vatAmount: number | null;

  @Column("text", { name: "RequestPayload", nullable: true })
  requestPayload: string | null;

  @Column("text", { name: "ResponsePayload", nullable: true })
  responsePayload: string | null;

  @ManyToOne(
    () => ProductCategory,
    (productCategory) => productCategory.transactionDetailPayments
  )
  @JoinColumn([{ name: "ProductCategoryID", referencedColumnName: "id" }])
  productCategory: ProductCategory;

  @Column("bigint", { name: "ProductCategoryID", nullable: true })
  productCategoryId: number | null;
}
