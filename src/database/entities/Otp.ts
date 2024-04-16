import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("OTP_pkey", ["id"], { unique: true })
@Entity("OTP", { schema: "public" })
export class Otp {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "PersonCode",
    nullable: true,
    length: 128,
  })
  personCode: string | null;

  @Column("character", { name: "OTP", nullable: true, length: 6 })
  otp: string | null;

  @Column("bigint", { name: "ApplicationID", nullable: true })
  applicationId: string | null;

  @Column("integer", { name: "OTPUsageType", nullable: true })
  otpUsageType: number | null;

  @Column("time without time zone", { name: "DateTimeCreated", nullable: true })
  dateTimeCreated: string | null;

  @Column("time without time zone", { name: "DateTimeExpired", nullable: true })
  dateTimeExpired: string | null;

  @Column("boolean", { name: "IsExpired", nullable: true })
  isExpired: boolean | null;

  @Column("boolean", { name: "IsValidated", nullable: true })
  isValidated: boolean | null;

  @Column("bigint", { name: "ContactOptionID", nullable: true })
  contactOptionId: string | null;

  @Column("character varying", { name: "Value", nullable: true, length: 100 })
  value: string | null;

  @Column("character varying", {
    name: "UniqueKey",
    nullable: true,
    length: 50,
  })
  uniqueKey: string | null;

  @Column("time without time zone", {
    name: "UniqueKeyDateTimeCreated",
    nullable: true,
  })
  uniqueKeyDateTimeCreated: string | null;

  @Column("time without time zone", {
    name: "UniqueKeyDateTimeExpired",
    nullable: true,
  })
  uniqueKeyDateTimeExpired: string | null;

  @Column("boolean", { name: "UniqueKeyIsExpired", nullable: true })
  uniqueKeyIsExpired: boolean | null;

  @Column("boolean", { name: "UniqueKeyIsValidated", nullable: true })
  uniqueKeyIsValidated: boolean | null;
}
