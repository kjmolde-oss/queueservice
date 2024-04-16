import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("TransactionDetailBillsPayment_pkey", ["id"], { unique: true })
@Entity("TransactionDetailBillsPayment", { schema: "public" })
export class TransactionDetailBillsPayment {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "TransactionID", nullable: true })
  transactionId: string | null;

  @Column("character varying", {
    name: "Attribute",
    nullable: true,
    length: 255,
  })
  attribute: string | null;

  @Column("text", { name: "Value", nullable: true })
  value: string | null;
}
