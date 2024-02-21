import { Column, Entity, Index, OneToMany } from "typeorm";
import { PersonContact } from "./person.contact.entity";

@Index("IX_contact_option", ["contactOptionId"], { unique: true })
@Index("PK_contact_option", ["contactOptionId"], { unique: true })
@Entity("ContactOption", { schema: "dbo", database: "TraxionPersonDB" })
export class ContactOption {
  @Column("int", { primary: true, name: "ContactOptionID" })
  contactOptionId: number;

  @Column("varchar", { name: "Name", nullable: true, length: 50 })
  name: string | null;

  @OneToMany(
    () => PersonContact,
    (personContact) => personContact.contactOption
  )
  personContacts: PersonContact[];
}
