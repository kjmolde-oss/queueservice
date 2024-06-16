import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { TransactionHeader } from "./transaction.header.entity";
import { UploadedFileDetails } from "./uploaded.file.details.entity";
import { UploadedFileDetailsLinkedAccount } from "./uploaded.file.details.linked.account.entity";
import { Merchant } from "./merchant.entity";
import { Application } from "./application.entity";

@Index("PK_UploadedFile", ["id"], { unique: true })
@Entity("UploadedFile", { schema: "dbo" })
export class UploadedFile {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Filename", nullable: true, length: 255 })
  filename: string | null;

  @Column("date", { name: "TransactionDate", nullable: true })
  transactionDate: Date | null;

  @Column("int", { name: "Tag", nullable: true })
  tag: number | null;

  @Column("bigint", { name: "BatchNumber", nullable: true })
  batchNumber: string | null;

  @Column("int", { name: "NumberOfTransactions", nullable: true })
  numberOfTransactions: number | null;

  @Column("bigint", { name: "TotalAmount", nullable: true })
  totalAmount: string | null;

  @Column("datetime", { name: "DateTimeCreated", nullable: true })
  dateTimeCreated: Date | null;

  @Column("varchar", { name: "CreatedBy", nullable: true, length: 128 })
  createdBy: string | null;

  @Column("varchar", { name: "UpdatedBy", nullable: true, length: 128 })
  updatedBy: string | null;

  @Column("int", { name: "Status", nullable: true })
  status: number | null;

  @Column("bit", { name: "IsExtractedForProcessing", nullable: true })
  isExtractedForProcessing: boolean | null;

  @Column("text", { name: "Remarks", nullable: true })
  remarks: string | null;

  @Column("uniqueidentifier", { name: "GUID", nullable: true })
  guid: string | null;

  @ManyToOne(() => Merchant, (merchant) => merchant.uploadedFiles)
  @JoinColumn([{ name: "MerchantID", referencedColumnName: "id" }])
  merchant: Merchant;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: number | null;

  @ManyToOne(
    () => TransactionHeader,
    (transactionHeader) => transactionHeader.uploadedFiles
  )
  @JoinColumn([{ name: "BatchReferenceID", referencedColumnName: "id" }])
  batchReference: TransactionHeader;

  @Column("bigint", { name: "BatchReferenceID", nullable: true })
  batchReferenceId: number | null;

  @ManyToOne(() => Application, (application) => application.uploadedFiles)
  @JoinColumn([{ name: "ApplicationID", referencedColumnName: "id" }])
  application: Application;

  @Column("bigint", { name: "ApplicationID", nullable: true })
  applicationId: number | null;

  @OneToMany(
    () => UploadedFileDetails,
    (uploadedFileDetails) => uploadedFileDetails.fileUpload
  )
  uploadedFileDetails: UploadedFileDetails[];

  @OneToMany(
    () => UploadedFileDetailsLinkedAccount,
    (uploadedFileDetailsLinkedAccount) =>
      uploadedFileDetailsLinkedAccount.fileUpload
  )
  uploadedFileDetailsLinkedAccounts: UploadedFileDetailsLinkedAccount[];
}
