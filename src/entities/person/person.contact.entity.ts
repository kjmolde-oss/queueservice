import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Person } from "./person.entity";
import { ContactOption } from "./contact.option.entity";

@Index("IX_PersonContact", ["value"], { unique: true })
@Index(
  "ix_PersonContact_ContactOptionID",
  ["personId", "value", "contactOptionId"],
  {}
)
@Index(
  "IX_PersonContact_PersonID_ContactOptionID_Value",
  ["value", "personId", "contactOptionId"],
  {}
)
@Index("PK_person_contact", ["personContactId"], { unique: true })
@Entity("PersonContact", { schema: "dbo", database: "TraxionPersonDB" })
export class PersonContact {
  @PrimaryGeneratedColumn({ type: "int", name: "PersonContactID" })
  personContactId: number;

  @Column("int", { name: "PersonID", nullable: true })
  personId: number | null;

  @Column("int", { name: "ContactOptionID", nullable: true })
  contactOptionId: number | null;

  @Column("varchar", {
    name: "Value",
    nullable: true,
    unique: true,
    length: 255,
  })
  value: string | null;

  @Column("int", { name: "IsActive", nullable: true })
  isActive: number | null;

  @Column("int", { name: "IsPrimary", nullable: true })
  isPrimary: number | null;

  @Column("int", {
    name: "VersionNumber",
    nullable: true,
    default: () => "(1)",
  })
  versionNumber: number | null;

  @ManyToOne(() => Person, (person) => person.personContacts)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "personId" }])
  person: Person;

  @ManyToOne(
    () => ContactOption,
    (contactOption) => contactOption.personContacts
  )
  @JoinColumn([
    { name: "ContactOptionID", referencedColumnName: "contactOptionId" },
  ])
  contactOption: ContactOption;
}
