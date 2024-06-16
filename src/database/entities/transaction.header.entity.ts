import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { PaymeLinkTransactionData } from "./payme.link.transaction.data.entity";
import { TransactionDetails } from "./transaction.details.entity";
import { TransactionCode } from "./transaction.code.entity";
import { Tender } from "./tender.entity";
import { UploadedFile } from "./uploaded.file.entity";
import { Application } from "./application.entity";
import { User } from "./user.entity";

@Index("PK_TransactionHeader", ["id"], { unique: true })
@Entity("TransactionHeader", { schema: "dbo" })
export class TransactionHeader {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", {
    name: "BatchReferenceNumber",
    nullable: true,
    length: 150,
  })
  batchReferenceNumber: string | null;

  @Column("date", { name: "TransactionDate", nullable: true })
  transactionDate: Date | null;

  @Column("bigint", { name: "CreatedByUserID" })
  createdByUserId: number | null; 

  @Column("bigint", { name: "ModifiedByUserID"})
  modifiedByUserId: number | null;

  @Column("text", { name: "Remarks", nullable: true })
  remarks: string | null;

  @Column("datetime", { name: "DateTimeCreated", nullable: true })
  dateTimeCreated: Date | null;

  @OneToMany(
    () => PaymeLinkTransactionData,
    (paymeLinkTransactionData) => paymeLinkTransactionData.batchReference
  )
  paymeLinkTransactionData: PaymeLinkTransactionData[];

  @OneToMany(
    () => TransactionDetails,
    (transactionDetails) => transactionDetails.batchReference
  )
  transactionDetails: TransactionDetails[];

  @ManyToOne(
    () => TransactionCode,
    (transactionCode) => transactionCode.transactionHeaders
  )
  @JoinColumn([{ name: "TransactionCodeID", referencedColumnName: "id" }])
  transactionCode: TransactionCode;

  @Column("bigint", { name: "TransactionCodeID", nullable: true })
  transactionCodeId: number | null;

  @ManyToOne(() => Tender, (tender) => tender.transactionHeaders)
  @JoinColumn([{ name: "TenderID", referencedColumnName: "id" }])
  tender: Tender;

  @Column("bigint", { name: "TenderID", nullable: true })
  tenderId: number | null;

  @ManyToOne(() => Application, (application) => application.transactionHeaders)
  @JoinColumn([{ name: "ApplicationID", referencedColumnName: "id" }])
  application: Application;

  @Column("bigint", { name: "ApplicationID", nullable: true })
  applicationId: number | null;

  @OneToMany(() => UploadedFile, (uploadedFile) => uploadedFile.batchReference)
  uploadedFiles: UploadedFile[];
}
