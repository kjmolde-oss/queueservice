import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { PersonContact } from "./person.contact.entity";
import { KycPersonContact } from "./kyc.person.contact.entity";
import { Otp } from "./otp.entity";

@Index("PK_ContactOption", ["id"], { unique: true })
@Entity("ContactOption", { schema: "dbo" })
export class ContactOption {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @OneToMany(
    () => KycPersonContact,
    (kycPersonContact) => kycPersonContact.contactOption
  )
  kycPersonContacts: KycPersonContact[];

  @OneToMany(() => Otp, (otp) => otp.contactOption)
  otps: Otp[];

  @OneToMany(
    () => PersonContact,
    (personContact) => personContact.contactOption
  )
  personContacts: PersonContact[];
}
