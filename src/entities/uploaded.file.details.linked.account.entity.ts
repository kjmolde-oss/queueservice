import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PK_UploadFileDetailsLinkedAccount", ["id"], { unique: true })
@Entity("UploadedFileDetailsLinkedAccount", { schema: "dbo", database: "TraxionPayCoreDB" })
export class UploadedFileDetailsLinkedAccount {
  @PrimaryGeneratedColumn({ type: "int", name: "ID" })
  id: number;

  @Column("int", { name: "FileUploadID", nullable: true })
  fileUploadId: number | null;

  @Column("int", { name: "PersonLinkedAccountID", nullable: true })
  personLinkedAccountId: number | null;

  @Column("nvarchar", { name: "RecordDetails", nullable: true })
  recordDetails: string | null;

  @Column("date", { name: "DateRecorded", nullable: true })
  dateRecorded: Date | null;
}
