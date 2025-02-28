import { Column, Entity, Index, JoinColumn, OneToOne, PrimaryGeneratedColumn } from "typeorm";
import { TransactionDetails } from "./transaction.details.entity";

@Index("PK_InstaPayTransactionLogs", ["id"], { unique: true })
@Entity("InstaPayTransactionLogs", { schema: "dbo" })
export class InstaPayTransactionLogs {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("bigint", { name: "TransactionID", nullable: true })
  transactionId: string | null;

  @Column("text", { name: "TransactionDetails", nullable: true })
  transactionDetails: string | null;

  @Column("varchar", {
    name: "ThirdPartyReferenceNumber",
    nullable: true,
    length: 130,
  })
  thirdPartyReferenceNumber: string | null;

  @Column("varchar", {
    name: "SenderAccountName",
    nullable: true,
    length: 150,
  })
  senderAccountName: string | null;

  @Column("varchar", {
    name: "SenderAccountNumber",
    nullable: true,
    length: 150,
  })
  senderAccountNumber: string | null;

  @Column("int", { name: "Status", nullable: true })
  status: number | null;

  @Column("datetime", { name: "DATETIMERecorded", nullable: true })
  datetimeRecorded: Date | null;

  @OneToOne(
    () => TransactionDetails,
    (transactionDetails) => transactionDetails.instapay
  )
  @JoinColumn([{ name: "TransactionID", referencedColumnName: "id" }])
  transaction: TransactionDetails;
}
