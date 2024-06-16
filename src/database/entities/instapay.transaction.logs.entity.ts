import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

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

  @Column("int", { name: "Status", nullable: true })
  status: number | null;

  @Column("datetime", { name: "DATETIMERecorded", nullable: true })
  datetimeRecorded: Date | null;
}
