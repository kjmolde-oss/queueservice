import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("EasyPadalaMessageQueue_pkey", ["id"], { unique: true })
@Entity("EasyPadalaMessageQueue", { schema: "public" })
export class EasyPadalaMessageQueue {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: string | null;

  @Column("character varying", {
    name: "SenderWalletCode",
    nullable: true,
    length: 120,
  })
  senderWalletCode: string | null;

  @Column("text", { name: "WalletTransferPayload", nullable: true })
  walletTransferPayload: string | null;

  @Column("text", { name: "Message", nullable: true })
  message: string | null;

  @Column("integer", { name: "Status", nullable: true })
  status: number | null;

  @Column("character varying", {
    name: "SweepReferenceNumber",
    nullable: true,
    length: 120,
  })
  sweepReferenceNumber: string | null;

  @Column("time without time zone", { name: "Timestamp" })
  timestamp: string;
}
