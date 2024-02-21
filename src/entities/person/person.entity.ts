import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
//import { PersonAaiRequestBody } from "./person.aai.request.body.entity";
import { PersonAddress } from "./person.address.entity";
import { PersonApplication } from "./person.application.entity";
import { PersonCbsCode } from "./person.cbs.code.entity";
import { PersonContact } from "./person.contact.entity";
import { PersonDevice } from "./person.device.entity";
import { PersonIdentification } from "./person.identification.entity";
import { PersonKey } from "./person.key.entity";
import { PersonReferral } from "./person.referral.entity";
import { PersonWork } from "./person.work.entity";
import { User } from "./user.entity";

@Index("IX_person", ["personCode"], { unique: true })
@Index("PK_person", ["personId"], { unique: true })
@Entity("Person", { schema: "dbo", database: "TraxionPersonDB" })
export class Person {
  @PrimaryGeneratedColumn({ type: "int", name: "PersonID" })
  personId: number;

  @Column("varchar", {
    name: "PersonCode",
    nullable: true,
    unique: true,
    length: 128,
  })
  personCode: string | null;

  @Column("varchar", { name: "FirstName", nullable: true, length: 50 })
  firstName: string | null;

  @Column("varchar", { name: "LastName", nullable: true, length: 50 })
  lastName: string | null;

  @Column("varchar", { name: "MiddleName", nullable: true, length: 50 })
  middleName: string | null;

  @Column("varchar", { name: "Suffix", nullable: true, length: 10 })
  suffix: string | null;

  @Column("varchar", { name: "BirthPlace", nullable: true, length: 255 })
  birthPlace: string | null;

  @Column("int", { name: "Gender", nullable: true, default: () => "(3)" })
  gender: number | null;

  @Column("int", { name: "CivilStatus", nullable: true })
  civilStatus: number | null;

  @Column("date", { name: "Birthdate", nullable: true })
  birthdate: Date | null;

  @Column("int", { name: "KycStatus", nullable: true, default: () => "(1)" })
  kycStatus: number | null;

  /*
  @OneToMany(
    () => PersonAaiRequestBody,
    (personAaiRequestBody) => personAaiRequestBody.person
  )
  personAaiRequestBodies: PersonAaiRequestBody[];
  */

  @OneToMany(() => PersonAddress, (personAddress) => personAddress.person)
  personAddresses: PersonAddress[];

  @OneToMany(
    () => PersonApplication,
    (personApplication) => personApplication.person
  )
  personApplications: PersonApplication[];

  @OneToMany(() => PersonCbsCode, (personCbsCode) => personCbsCode.person)
  personCbsCodes: PersonCbsCode[];

  @OneToMany(() => PersonContact, (personContact) => personContact.person)
  personContacts: PersonContact[];

  @OneToMany(() => PersonDevice, (personDevice) => personDevice.person)
  personDevices: PersonDevice[];

  @OneToMany(
    () => PersonIdentification,
    (personIdentification) => personIdentification.person
  )
  personIdentifications: PersonIdentification[];

  @OneToMany(() => PersonKey, (personKey) => personKey.person)
  personKeys: PersonKey[];

  @OneToMany(() => PersonReferral, (personReferral) => personReferral.person)
  personReferrals: PersonReferral[];

  @OneToMany(() => PersonWork, (personWork) => personWork.person)
  personWorks: PersonWork[];

  @OneToMany(() => User, (user) => user.person)
  users: User[];
}
