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

@Index("PK_PersonLinkedAccount", ["id"], { unique: true })
@Entity("PersonLinkedAccount", { schema: "dbo", database: "TraxionPayCoreDB" })
export class PersonLinkedAccount {
  @PrimaryGeneratedColumn({ type: "int", name: "ID" })
  id: number;

  @Column("int", { name: "AccountTypeID", nullable: true })
  accountTypeId: number | null;

  @Column("varchar", { name: "AccountName", nullable: true, length: 200 })
  accountName: string | null;

  @Column("varchar", { name: "AccountNumber", nullable: true, length: 50 })
  accountNumber: string | null;

  @Column("money", { name: "Balance", nullable: true })
  balance: number | null;

  @Column("datetime", { name: "DateLastUppdated", nullable: true })
  dateLastUppdated: Date | null;

  @Column("varchar", {
    name: "AuthenticationToken",
    nullable: true,
    length: 128,
  })
  authenticationToken: string | null;

  @Column("int", { name: "IsActive", nullable: true })
  isActive: number | null;

  @ManyToOne(() => Person, (person) => person.personLinkedAccounts)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "personId" }])
  person: Person;

  @ManyToOne(
    () => Institution,
    (institution) => institution.personLinkedAccounts
  )
  @JoinColumn([
    { name: "InstitutionID", referencedColumnName: "institutionId" },
  ])
  institution: Institution;
}
