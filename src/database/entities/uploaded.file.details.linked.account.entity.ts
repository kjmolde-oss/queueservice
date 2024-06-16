import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { UploadedFile } from "./uploaded.file.entity";
import { PersonLinkedAccount } from "./person.linked.account.entity";

@Index("PK_UploadedFileDetailsLinkedAccount", ["id"], { unique: true })
@Entity("UploadedFileDetailsLinkedAccount", { schema: "dbo" })
export class UploadedFileDetailsLinkedAccount {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("text", { name: "RecordDetails", nullable: true })
  recordDetails: string | null;

  @Column("date", { name: "DateRecorded", nullable: true })
  dateRecorded: Date | null;

  @ManyToOne(
    () => UploadedFile,
    (uploadedFile) => uploadedFile.uploadedFileDetailsLinkedAccounts
  )
  @JoinColumn([{ name: "FileUploadID", referencedColumnName: "id" }])
  fileUpload: UploadedFile;

  @Column("bigint", { name: "FileUploadID", nullable: true })
  fileUploadId: number | null;

  @ManyToOne(
    () => PersonLinkedAccount,
    (personLinkedAccount) =>
      personLinkedAccount.uploadedFileDetailsLinkedAccounts
  )
  @JoinColumn([{ name: "PersonLinkedAccountID", referencedColumnName: "id" }])
  personLinkedAccount: PersonLinkedAccount;

  @Column("bigint", { name: "PersonLinkedAccountID", nullable: true })
  personLinkedAccountId: number | null;
}
