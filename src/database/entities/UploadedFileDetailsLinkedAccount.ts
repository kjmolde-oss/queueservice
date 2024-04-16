import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("UploadedFileDetailsLinkedAccount_pkey", ["id"], { unique: true })
@Entity("UploadedFileDetailsLinkedAccount", { schema: "public" })
export class UploadedFileDetailsLinkedAccount {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "FileUploadID", nullable: true })
  fileUploadId: string | null;

  @Column("bigint", { name: "PersonLinkedAccountID", nullable: true })
  personLinkedAccountId: string | null;

  @Column("text", { name: "RecordDetails", nullable: true })
  recordDetails: string | null;

  @Column("date", { name: "DateRecorded", nullable: true })
  dateRecorded: string | null;
}
