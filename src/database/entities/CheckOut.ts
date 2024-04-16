import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("CheckOut_pkey", ["id"], { unique: true })
@Entity("CheckOut", { schema: "public" })
export class CheckOut {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "ReferenceNumber",
    nullable: true,
    length: 128,
  })
  referenceNumber: string | null;

  @Column("character varying", {
    name: "RequestingReferenceNumber",
    nullable: true,
    length: 255,
  })
  requestingReferenceNumber: string | null;

  @Column("character varying", {
    name: "Description",
    nullable: true,
    length: 255,
  })
  description: string | null;

  @Column("bigint", { name: "ApplicationID", nullable: true })
  applicationId: string | null;

  @Column("bigint", { name: "Type", nullable: true })
  type: string | null;

  @Column("integer", { name: "Amount", nullable: true })
  amount: number | null;

  @Column("character varying", {
    name: "ReceiverWalletCode",
    nullable: true,
    length: 50,
  })
  receiverWalletCode: string | null;

  @Column("time without time zone", { name: "DATETIMECreated", nullable: true })
  datetimeCreated: string | null;

  @Column("character varying", {
    name: "SenderWalletCode",
    nullable: true,
    length: 50,
  })
  senderWalletCode: string | null;

  @Column("character varying", {
    name: "TransactionReferenceNumber",
    nullable: true,
    length: 128,
  })
  transactionReferenceNumber: string | null;
}
