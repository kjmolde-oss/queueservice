import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { KycPersonAddress } from "./kyc.person.address.entity";
import { KycPersonContact } from "./kyc.person.contact.entity";

@Index("PK_KYCPerson", ["id"], { unique: true })
@Entity("KYCPerson", { schema: "dbo" })
export class KycPerson {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "PersonCode", nullable: true, length: 150 })
  personCode: string | null;

  @Column("varchar", { name: "FirstName", nullable: true, length: 150 })
  firstName: string | null;

  @Column("varchar", { name: "LastName", nullable: true, length: 150 })
  lastName: string | null;

  @Column("varchar", { name: "MiddleName", nullable: true, length: 50 })
  middleName: string | null;

  @Column("varchar", { name: "Suffix", nullable: true, length: 10 })
  suffix: string | null;

  @Column("varchar", { name: "BirthPlace", nullable: true, length: 255 })
  birthPlace: string | null;

  @Column("int", { name: "Gender", nullable: true })
  gender: number | null;

  @Column("int", { name: "CivilStatus", nullable: true })
  civilStatus: number | null;

  @Column("date", { name: "Birthdate", nullable: true })
  birthdate: Date | null;

  @OneToMany(
    () => KycPersonAddress,
    (kycPersonAddress) => kycPersonAddress.kycPerson
  )
  kycPersonAddresses: KycPersonAddress[];

  @OneToMany(
    () => KycPersonContact,
    (kycPersonContact) => kycPersonContact.kycPerson
  )
  kycPersonContacts: KycPersonContact[];
}
