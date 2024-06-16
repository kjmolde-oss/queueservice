import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Person } from "./person.entity";
import { Application } from "./application.entity";
import { ContactOption } from "./contact.option.entity";

@Index("PK_OTP", ["id"], { unique: true })
@Entity("OTP", { schema: "dbo" })
export class Otp {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("char", { name: "OTP", nullable: true, length: 6 })
  otp: string | null;

  @Column("int", { name: "OTPUsageType", nullable: true })
  otpUsageType: number | null;

  @Column("datetime", { name: "DateTimeCreated", nullable: true })
  dateTimeCreated: Date | null;

  @Column("datetime", { name: "DateTimeExpired", nullable: true })
  dateTimeExpired: Date | null;

  @Column("bit", { name: "IsExpired", nullable: true })
  isExpired: boolean | null;

  @Column("bit", { name: "IsValidated", nullable: true })
  isValidated: boolean | null;

  @Column("varchar", { name: "Value", nullable: true, length: 100 })
  value: string | null;

  @Column("varchar", { name: "UniqueKey", nullable: true, length: 50 })
  uniqueKey: string | null;

  @Column("datetime", { name: "UniqueKeyDateTimeCreated", nullable: true })
  uniqueKeyDateTimeCreated: Date | null;

  @Column("datetime", { name: "UniqueKeyDateTimeExpired", nullable: true })
  uniqueKeyDateTimeExpired: Date | null;

  @Column("bit", { name: "UniqueKeyIsExpired", nullable: true })
  uniqueKeyIsExpired: boolean | null;

  @Column("bit", { name: "UniqueKeyIsValidated", nullable: true })
  uniqueKeyIsValidated: boolean | null;

  @ManyToOne(() => Application, (application) => application.otps)
  @JoinColumn([{ name: "ApplicationID", referencedColumnName: "id" }])
  application: Application;

  @Column("bigint", { name: "ApplicationID", nullable: true })
  applicationId: number | null;

  @ManyToOne(() => ContactOption, (contactOption) => contactOption.otps)
  @JoinColumn([{ name: "ContactOptionID", referencedColumnName: "id" }])
  contactOption: ContactOption;

  @Column("bigint", { name: "ContactOptionID", nullable: true })
  contactOptionId: number | null;

  @ManyToOne(() => Person, (person) => person.otps)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "id" }])
  person: Person;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: number | null;
}
