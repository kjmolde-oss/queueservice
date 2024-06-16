import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Person } from "./person.entity";
import { Institution } from "./institution.entity";
import { AccountType } from "./account.type.entity";

@Index("PK_ExternalPersonLinkedAccount", ["id"], { unique: true })
@Entity("ExternalPersonLinkedAccount", { schema: "dbo" })
export class ExternalPersonLinkedAccount {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "AccountNumber", nullable: true, length: 255 })
  accountNumber: string | null;

  @Column("varchar", {
    name: "AuthenticationToken",
    nullable: true,
    length: 255,
  })
  authenticationToken: string | null;

  @Column("int", { name: "Status", nullable: true })
  status: number | null;

  @Column("datetime", { name: "DateCreated", nullable: true })
  dateCreated: Date | null;

  @ManyToOne(() => Person, (person) => person.externalPersonLinkedAccounts)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "id" }])
  person: Person;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: number | null;

  @ManyToOne(
    () => Institution,
    (institution) => institution.externalPersonLinkedAccounts
  )
  @JoinColumn([{ name: "InstitutionID", referencedColumnName: "id" }])
  institution: Institution;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: number | null;

  @ManyToOne(
    () => AccountType,
    (accountType) => accountType.externalPersonLinkedAccounts
  )
  @JoinColumn([{ name: "AccountTypeID", referencedColumnName: "id" }])
  accountType: AccountType;

  @Column("bigint", { name: "AccountTypeID", nullable: true })
  accountTypeId: number | null;
}
