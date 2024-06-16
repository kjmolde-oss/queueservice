import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Merchant } from "./merchant.entity";

@Index("PK_EasyPadalaMessageQueue", ["id"], { unique: true })
@Entity("EasyPadalaMessageQueue", { schema: "dbo" })
export class EasyPadalaMessageQueue {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "SenderWalletCode", nullable: true, length: 150 })
  senderWalletCode: string | null;

  @Column("text", { name: "WalletTransferPayload", nullable: true })
  walletTransferPayload: string | null;

  @Column("text", { name: "Message", nullable: true })
  message: string | null;

  @Column("int", { name: "Status", nullable: true })
  status: number | null;

  @Column("varchar", {
    name: "SweepReferenceNumber",
    nullable: true,
    length: 150,
  })
  sweepReferenceNumber: string | null;

  @Column("datetime", { name: "Timestamp", nullable: true })
  timestamp: Date | null;

  @ManyToOne(() => Merchant, (merchant) => merchant.easyPadalaMessageQueues)
  @JoinColumn([{ name: "MerchantID", referencedColumnName: "id" }])
  merchant: Merchant;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: number | null;
}
