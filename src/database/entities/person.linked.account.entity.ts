import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Person } from "./person.entity";
import { UploadedFileDetailsLinkedAccount } from "./uploaded.file.details.linked.account.entity";
import { AccountType } from "./account.type.entity";
import { Institution } from "./institution.entity";

@Index("PK_PersonLinkedAccount", ["id"], { unique: true })
@Entity("PersonLinkedAccount", { schema: "dbo" })
export class PersonLinkedAccount {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "AccountName", nullable: true, length: 150 })
  accountName: string | null;

  @Column("varchar", { name: "AccountNumber", nullable: true, length: 150 })
  accountNumber: string | null;

  @Column("int", { name: "Balance", nullable: true })
  balance: number | null;

  @Column("datetime", { name: "DateLastUppdated", nullable: true })
  dateLastUppdated: Date | null;

  @Column("varchar", {
    name: "AuthenticationToken",
    nullable: true,
    length: 150,
  })
  authenticationToken: string | null;

  @Column("bit", { name: "IsActive", nullable: true })
  isActive: boolean | null;

  @ManyToOne(() => Person, (person) => person.personLinkedAccounts)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "id" }])
  person: Person;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: number | null;

  @ManyToOne(
    () => Institution,
    (institution) => institution.personLinkedAccounts
  )
  @JoinColumn([{ name: "InstitutionID", referencedColumnName: "id" }])
  institution: Institution;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: number | null;

  @ManyToOne(
    () => AccountType,
    (accountType) => accountType.personLinkedAccounts
  )
  @JoinColumn([{ name: "AccountTypeID", referencedColumnName: "id" }])
  accountType: AccountType;

  @Column("bigint", { name: "AccountTypeID", nullable: true })
  accountTypeId: number | null;

  @OneToMany(
    () => UploadedFileDetailsLinkedAccount,
    (uploadedFileDetailsLinkedAccount) =>
      uploadedFileDetailsLinkedAccount.personLinkedAccount
  )
  uploadedFileDetailsLinkedAccounts: UploadedFileDetailsLinkedAccount[];
}
