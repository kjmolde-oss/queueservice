import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("UploadedFileDetails_pkey", ["id"], { unique: true })
@Entity("UploadedFileDetails", { schema: "public" })
export class UploadedFileDetails {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "FileUploadID", nullable: true })
  fileUploadId: string | null;

  @Column("text", { name: "FileBodyDetails", nullable: true })
  fileBodyDetails: string | null;

  @Column("integer", { name: "RecordStatus", nullable: true })
  recordStatus: number | null;

  @Column("date", { name: "DateRecorded", nullable: true })
  dateRecorded: string | null;
}
