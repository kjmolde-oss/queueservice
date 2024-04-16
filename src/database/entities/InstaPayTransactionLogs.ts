import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("InstaPayTransactionLogs_pkey", ["id"], { unique: true })
@Entity("InstaPayTransactionLogs", { schema: "public" })
export class InstaPayTransactionLogs {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "TransactionID", nullable: true })
  transactionId: string | null;

  @Column("text", { name: "TransactionDetails", nullable: true })
  transactionDetails: string | null;

  @Column("character varying", {
    name: "ThirdPartyReferenceNumber",
    nullable: true,
    length: 120,
  })
  thirdPartyReferenceNumber: string | null;

  @Column("integer", { name: "Status", nullable: true })
  status: number | null;

  @Column("time without time zone", {
    name: "DATETIMERecorded",
    nullable: true,
  })
  datetimeRecorded: string | null;
}
