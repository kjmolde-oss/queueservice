import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("UploadedFile_pkey", ["id"], { unique: true })
@Entity("UploadedFile", { schema: "public" })
export class UploadedFile {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "Filename", nullable: true, length: 50 })
  filename: string | null;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: string | null;

  @Column("date", { name: "TransactionDate", nullable: true })
  transactionDate: string | null;

  @Column("integer", { name: "Tag", nullable: true })
  tag: number | null;

  @Column("bigint", { name: "BatchNumber", nullable: true })
  batchNumber: string | null;

  @Column("integer", { name: "NumberOfTransactions", nullable: true })
  numberOfTransactions: number | null;

  @Column("bigint", { name: "TotalOfAmount", nullable: true })
  totalOfAmount: string | null;

  @Column("bigint", { name: "BatchReferenceID", nullable: true })
  batchReferenceId: string | null;

  @Column("time without time zone", { name: "DATETIMECreated", nullable: true })
  datetimeCreated: string | null;

  @Column("character varying", {
    name: "CreatedBy",
    nullable: true,
    length: 128,
  })
  createdBy: string | null;

  @Column("character varying", {
    name: "UpdatedBy",
    nullable: true,
    length: 128,
  })
  updatedBy: string | null;

  @Column("integer", { name: "Status" })
  status: number;

  @Column("boolean", { name: "IsExtractedForProcessing", nullable: true })
  isExtractedForProcessing: boolean | null;

  @Column("text", { name: "Remarks", nullable: true })
  remarks: string | null;

  @Column("uuid", { name: "GUID", nullable: true })
  guid: string | null;

  @Column("bigint", { name: "ApplicationID", nullable: true })
  applicationId: string | null;
}
