import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PK__MessageQ__3214EC076831C4E0", ["id"], { unique: true })
@Entity("EasyPadalaMessageQueue", { schema: "dbo", database: "TraxionPayCoreDB" })
export class EasyPadalaMessageQueue {
  @PrimaryGeneratedColumn({ type: "int", name: "Id" })
  id: number;

  @Column("int", { name: "MerchantID", nullable: true })
  merchantId: number | null;

  @Column("varchar", { name: "SenderWalletCode", nullable: true, length: 120 })
  senderWalletCode: string | null;

  @Column("nvarchar", { name: "WalletTransferPayload", nullable: true })
  walletTransferPayload: string | null;

  @Column("nvarchar", { name: "Message", nullable: true })
  message: string | null;

  @Column("int", { name: "Status", nullable: true })
  status: number | null;

  @Column("varchar", {
    name: "SweepReferenceNumber",
    nullable: true,
    length: 120,
  })
  sweepReferenceNumber: string | null;

  @Column("datetime", { name: "Timestamp", default: () => "sysdatetime()" })
  timestamp: Date;
}
