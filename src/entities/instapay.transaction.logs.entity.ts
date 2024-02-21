import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PK_InstaPayTransactionLogs", ["instaPayTransactionLogsId"], {
  unique: true,
})
@Entity("InstaPayTransactionLogs", { schema: "dbo", database: "TraxionPayCoreDB" })
export class InstaPayTransactionLogs {
  @PrimaryGeneratedColumn({ type: "int", name: "InstaPayTransactionLogsID" })
  instaPayTransactionLogsId: number;

  @Column("int", { name: "TransactionID", nullable: true })
  transactionId: number | null;

  @Column("nvarchar", { name: "TransactionDetails", nullable: true })
  transactionDetails: string | null;

  @Column("varchar", {
    name: "ThirdPartyReferenceNumber",
    nullable: true,
    length: 120,
  })
  thirdPartyReferenceNumber: string | null;

  @Column("int", { name: "Status", nullable: true })
  status: number | null;

  @Column("datetime", { name: "DateTimeRecorded", nullable: true })
  dateTimeRecorded: Date | null;
}
