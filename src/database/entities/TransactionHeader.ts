import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("TransactionHeader_pkey", ["id"], { unique: true })
@Entity("TransactionHeader", { schema: "public" })
export class TransactionHeader {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "BatchReferenceNumber",
    nullable: true,
    length: 30,
  })
  batchReferenceNumber: string | null;

  @Column("bigint", { name: "TransactionCodeID", nullable: true })
  transactionCodeId: string | null;

  @Column("bigint", { name: "TenderID", nullable: true })
  tenderId: string | null;

  @Column("bigint", { name: "ApplicationID", nullable: true })
  applicationId: string | null;

  @Column("date", { name: "TransactionDate", nullable: true })
  transactionDate: string | null;

  @Column("timestamp with time zone", { name: "DateCreated", nullable: true })
  dateCreated: string | null;

  @Column("character varying", {
    name: "CreatedBy",
    nullable: true,
    length: 128,
  })
  createdBy: string | null;

  @Column("character varying", {
    name: "ModifiedBy",
    nullable: true,
    length: 128,
  })
  modifiedBy: string | null;

  @Column("text", { name: "Remarks", nullable: true })
  remarks: string | null;
}
