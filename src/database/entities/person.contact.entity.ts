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

@Index("PK_PersonContact", ["id"], { unique: true })
@Entity("PersonContact", { schema: "dbo" })
export class PersonContact {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Value", nullable: true, length: 255 })
  value: string | null;

  @Column("bit", { name: "IsActive", nullable: true })
  isActive: boolean | null;

  @Column("bit", { name: "IsPrimary", nullable: true })
  isPrimary: boolean | null;

  @Column("int", { name: "VersionNumber", nullable: true })
  versionNumber: number | null;

  @ManyToOne(() => Person, (person) => person.personContacts)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "id" }])
  person: Person;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: number | null;

  @ManyToOne(
    () => ContactOption,
    (contactOption) => contactOption.personContacts
  )
  @JoinColumn([{ name: "ContactOptionID", referencedColumnName: "id" }])
  contactOption: ContactOption;

  @Column("bigint", { name: "ContactOptionID", nullable: true })
  contactOptionId: number | null;
}
