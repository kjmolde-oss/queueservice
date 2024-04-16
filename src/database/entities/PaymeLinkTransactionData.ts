import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PaymeLinkTransactionData_pkey", ["id"], { unique: true })
@Entity("PaymeLinkTransactionData", { schema: "public" })
export class PaymeLinkTransactionData {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "PaymeLinkID", nullable: true })
  paymeLinkId: string | null;

  @Column("text", { name: "RequestPayload", nullable: true })
  requestPayload: string | null;

  @Column("time without time zone", {
    name: "DATETIMEInitialize",
    nullable: true,
  })
  datetimeInitialize: string | null;

  @Column("bigint", { name: "PaymePaymentMethodID", nullable: true })
  paymePaymentMethodId: string | null;

  @Column("bigint", { name: "BatchReferenceID", nullable: true })
  batchReferenceId: string | null;

  @Column("character varying", {
    name: "ReceiverPersonCode",
    nullable: true,
    length: 50,
  })
  receiverPersonCode: string | null;

  @Column("boolean", { name: "IsTransact", nullable: true })
  isTransact: boolean | null;
}
