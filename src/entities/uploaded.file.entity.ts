import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Merchant } from "./merchant.entity";
import { UploadedFileDetails } from "./uploaded.file.details.entity";

@Index("ix_UploadedFile_FileName", ["filename"], {})
@Index(
  "ix_UploadedFile_Tag_Status_IsExtracted",
  ["fileUploadId", "tag", "status", "isExtractedForProcessing"],
  {}
)
@Index("PK_UploadedFile", ["fileUploadId"], { unique: true })
@Entity("UploadedFile", { schema: "dbo", database: "TraxionPayCoreDB" })
export class UploadedFile {
  @PrimaryGeneratedColumn({ type: "int", name: "FileUploadID" })
  fileUploadId: number;

  @Column("varchar", { name: "Filename", nullable: true, length: 50 })
  filename: string | null;

  @Column("date", { name: "TransactionDate", nullable: true })
  transactionDate: Date | null;

  @Column("int", { name: "Tag", nullable: true })
  tag: number | null;

  @Column("int", { name: "BatchNumber", nullable: true })
  batchNumber: number | null;

  @Column("int", { name: "NumberOfTransactions", nullable: true })
  numberOfTransactions: number | null;

  @Column("decimal", {
    name: "TotalOfAmount",
    nullable: true,
    precision: 18,
    scale: 4,
  })
  totalOfAmount: number | null;

  @Column("bigint", { name: "BatchReferenceID", nullable: true })
  batchReferenceId: string | null;

  @Column("datetime", {
    name: "DateTimeCreated",
    nullable: true,
    default: () => "getdate()",
  })
  dateTimeCreated: Date | null;

  @Column("varchar", { name: "CreatedBy", nullable: true, length: 128 })
  createdBy: string | null;

  @Column("varchar", { name: "UpdatedBy", nullable: true, length: 128 })
  updatedBy: string | null;

  @Column("int", { name: "Status", default: () => "(0)" })
  status: number;

  @Column("int", {
    name: "IsExtractedForProcessing",
    nullable: true,
    default: () => "(0)",
  })
  isExtractedForProcessing: number | null;

  @Column("nvarchar", { name: "Remarks", nullable: true })
  remarks: string | null;

  @Column("varchar", {
    name: "GUID",
    nullable: true,
    length: 128,
    default: () => "newid()",
  })
  guid: string | null;

  @Column("int", { name: "ApplicationID", nullable: true })
  applicationId: number | null;

  @ManyToOne(() => Merchant, (merchant) => merchant.uploadedFiles)
  @JoinColumn([{ name: "MerchantID", referencedColumnName: "merchantId" }])
  merchant: Merchant;

  @OneToMany(
    () => UploadedFileDetails,
    (uploadedFileDetails) => uploadedFileDetails.fileUpload
  )
  uploadedFileDetails: UploadedFileDetails[];
}
