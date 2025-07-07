import {
  Column,
  Entity,
  Index,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { PaymeBankAccount } from "./payme.bank.account.entity";
import { PaymeLink } from "./payme.link.entity";
import { PersonAaiRequestBody } from "./person.aai.request.body.entity";
import { PersonAaiRequestBodyArchive } from "./person.aai.request.body.archive.entity";
import { PersonAddress } from "./person.address.entity";
import { PersonApplication } from "./person.application.entity";
import { PersonCbsCode } from "./person.cbs.code.entity";
import { PersonContact } from "./person.contact.entity";
import { PersonDevice } from "./person.device.entity";
import { PersonIdentification } from "./person.identification.entity";
import { PersonLinkedAccount } from "./person.linked.account.entity";
import { PersonReferral } from "./person.referral.entity";
import { PersonWork } from "./person.work.entity";
import { QrphReferenceLabel } from "./qrph.reference.label.entity";
import { User } from "./user.entity";
import { Wallet } from "./wallet.entity";
import { ExternalPersonLinkedAccount } from "./external.person.linked.account.entity";
import { Merchant } from "./merchant.entity";
import { Otp } from "./otp.entity";
import { PersonMetadata } from "./person.metadata.entity";
import { AuditTrail } from "./audit.trail.entity";

@Index("PK_Person", ["id"], { unique: true })
@Entity("Person", { schema: "dbo" })
export class Person {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "PersonCode", nullable: true, length: 128 })
  personCode: string | null;

  @Column("varchar", { name: "FirstName", nullable: true, length: 150 })
  firstName: string | null;

  @Column("varchar", { name: "LastName", nullable: true, length: 150 })
  lastName: string | null;

  @Column("varchar", { name: "MiddleName", nullable: true, length: 150 })
  middleName: string | null;

  @Column("varchar", { name: "Suffix", nullable: true, length: 10 })
  suffix: string | null;

  @Column("varchar", { name: "BirthPlace", nullable: true, length: 255 })
  birthPlace: string | null;

  @Column("int", { name: "Gender", nullable: true })
  gender: number | null;

  @Column("int", { name: "CivilStatus", nullable: true })
  civilStatus: number | null;

  @Column("date", { name: "BirthDate", nullable: true })
  birthDate: Date | null;

  @Column("int", { name: "KYCStatus", nullable: true })
  kycStatus: number | null;

  @Column("varchar", { name: "SecretKey", nullable: true, length: 128 })
  secretKey: string | null;

  @OneToMany(
    () => ExternalPersonLinkedAccount,
    (externalPersonLinkedAccount) => externalPersonLinkedAccount.person
  )
  externalPersonLinkedAccounts: ExternalPersonLinkedAccount[];

  @OneToMany(() => Merchant, (merchant) => merchant.person)
  merchants: Merchant[];

  @OneToMany(() => Otp, (otp) => otp.person)
  otps: Otp[];

  @OneToMany(
    () => PaymeBankAccount,
    (paymeBankAccount) => paymeBankAccount.person
  )
  paymeBankAccounts: PaymeBankAccount[];

  @OneToMany(() => PaymeLink, (paymeLink) => paymeLink.person)
  paymeLinks: PaymeLink[];

  @OneToMany(
    () => PersonAaiRequestBody,
    (personAaiRequestBody) => personAaiRequestBody.person
  )
  personAaiRequestBodies: PersonAaiRequestBody[];

  @OneToMany(
    () => PersonAaiRequestBodyArchive,
    (personAaiRequestBodyArchive) => personAaiRequestBodyArchive.person
  )
  personAaiRequestBodyArchives: PersonAaiRequestBodyArchive[];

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

  @OneToMany(
    () => PersonLinkedAccount,
    (personLinkedAccount) => personLinkedAccount.person
  )
  personLinkedAccounts: PersonLinkedAccount[];

  @OneToMany(() => PersonReferral, (personReferral) => personReferral.person)
  personReferrals: PersonReferral[];

  @OneToMany(() => PersonWork, (personWork) => personWork.person)
  personWorks: PersonWork[];

  @OneToMany(
    () => QrphReferenceLabel,
    (qrphReferenceLabel) => qrphReferenceLabel.person
  )
  qrphReferenceLabels: QrphReferenceLabel[];

  @OneToOne(() => User, (user) => user.person)
  user: User;

  @OneToMany(() => Wallet, (wallet) => wallet.person)
  wallets: Wallet[];

  @OneToOne(() => Wallet, (wallet) => wallet.person)
  wallet: Wallet;

  @OneToMany(() => PersonMetadata, (personMetadata) => personMetadata.person)
  personMetadatas: PersonMetadata[];

  @Column('datetime', {
    name: 'DateRegister',
    nullable: true,
    default: () => 'getdate()',
  })
  dateRegister: Date | null;

  @Column('datetime', {
    name: 'DateKYCVerify',
    nullable: true,
    default: () => 'getdate()',
  })
  dateKycVerify: Date | null;

  @OneToMany(() => AuditTrail, (auditTrail) => auditTrail.person)
  auditTrails: AuditTrail[];
}
