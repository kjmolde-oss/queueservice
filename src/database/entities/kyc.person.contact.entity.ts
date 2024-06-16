import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { KycPerson } from "./kyc.person.entity";
import { ContactOption } from "./contact.option.entity";

@Index("PK_KYCPersonContact", ["id"], { unique: true })
@Entity("KYCPersonContact", { schema: "dbo" })
export class KycPersonContact {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Value", nullable: true, length: 255 })
  value: string | null;

  @Column("bit", { name: "IsActive", nullable: true })
  isActive: boolean | null;

  @Column("bit", { name: "IsPrimary", nullable: true })
  isPrimary: boolean | null;

  @ManyToOne(() => KycPerson, (kycPerson) => kycPerson.kycPersonContacts)
  @JoinColumn([{ name: "KYCPersonID", referencedColumnName: "id" }])
  kycPerson: KycPerson;

  @Column("bigint", { name: "KYCPersonID", nullable: true })
  kycPersonId: number | null;

  @ManyToOne(
    () => ContactOption,
    (contactOption) => contactOption.kycPersonContacts
  )
  @JoinColumn([{ name: "ContactOptionID", referencedColumnName: "id" }])
  contactOption: ContactOption;

  @Column("bigint", { name: "ContactOptionID", nullable: true })
  contactOptionId: number | null;
}
