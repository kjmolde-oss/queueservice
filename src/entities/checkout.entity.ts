import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PK_SendMoneyRequest", ["id"], { unique: true })
@Entity("CheckOut", { schema: "dbo", database: "TraxionPayCoreDB" })
export class CheckOut {
  @PrimaryGeneratedColumn({ type: "int", name: "ID" })
  id: number;

  @Column("varchar", { name: "ReferenceNumber", nullable: true, length: 128 })
  referenceNumber: string | null;

  @Column("varchar", {
    name: "RequestingReferenceNumber",
    nullable: true,
    length: 500,
  })
  requestingReferenceNumber: string | null;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @Column("int", { name: "ApplicationID", nullable: true })
  applicationId: number | null;

  @Column("int", { name: "Type", nullable: true })
  type: number | null;

  @Column("decimal", {
    name: "Amount",
    nullable: true,
    precision: 16,
    scale: 4,
  })
  amount: number | null;

  @Column("varchar", { name: "ReceiverWalletCode", nullable: true, length: 25 })
  receiverWalletCode: string | null;

  @Column("datetime", { name: "DateTimeCreated", nullable: true })
  dateTimeCreated: Date | null;

  @Column("varchar", { name: "SenderWalletCode", nullable: true, length: 25 })
  senderWalletCode: string | null;

  @Column("varchar", {
    name: "TransactionReferenceNumber",
    nullable: true,
    length: 128,
  })
  transactionReferenceNumber: string | null;
}
