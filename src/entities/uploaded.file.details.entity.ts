import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { UploadedFile } from "./uploaded.file.entity";

@Index("PK_UploadedFileDetails", ["fileUploadDetailsId"], { unique: true })
@Entity("UploadedFileDetails", { schema: "dbo", database: "TraxionPayCoreDB" })
export class UploadedFileDetails {
  @PrimaryGeneratedColumn({ type: "int", name: "FileUploadDetailsID" })
  fileUploadDetailsId: number;

  @Column("nvarchar", { name: "FileBodyDetails", nullable: true })
  fileBodyDetails: string | null;

  @Column("int", { name: "RecordStatus", nullable: true })
  recordStatus: number | null;

  @Column("date", { name: "DateRecorded", nullable: true })
  dateRecorded: Date | null;

  @ManyToOne(
    () => UploadedFile,
    (uploadedFile) => uploadedFile.uploadedFileDetails
  )
  @JoinColumn([{ name: "FileUploadID", referencedColumnName: "fileUploadId" }])
  fileUpload: UploadedFile;
}
