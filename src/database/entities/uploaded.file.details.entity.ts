import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { UploadedFile } from "./uploaded.file.entity";

@Index("PK_UploadedFileDetails", ["id"], { unique: true })
@Entity("UploadedFileDetails", { schema: "dbo" })
export class UploadedFileDetails {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("text", { name: "Details", nullable: true })
  details: string | null;

  @Column("int", { name: "RecordStatus", nullable: true })
  recordStatus: number | null;

  @Column("date", { name: "DateRecorded", nullable: true })
  dateRecorded: Date | null;

  @ManyToOne(
    () => UploadedFile,
    (uploadedFile) => uploadedFile.uploadedFileDetails
  )
  @JoinColumn([{ name: "FileUploadID", referencedColumnName: "id" }])
  fileUpload: UploadedFile;

  @Column("bigint", { name: "FileUploadID", nullable: true })
  fileUploadId: number | null;
}
