import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index(
  "ix_OTP",
  [
    "applicationId",
    "otpUsageType",
    "isExpired",
    "isValidated",
    "personCode",
    "otp",
  ],
  {}
)
@Index("ix_OTP_Uniquekey", ["isExpired", "isValidated", "uniqueKey"], {})
@Index("PK_otp", ["id"], { unique: true })
@Entity("OTP", { schema: "dbo", database: "TraxionPersonDB" })
export class Otp {
  @PrimaryGeneratedColumn({ type: "bigint", name: "Id" })
  id: string;

  @Column("varchar", { name: "PersonCode", nullable: true, length: 128 })
  personCode: string | null;

  @Column("char", { name: "OTP", nullable: true, length: 6 })
  otp: string | null;

  @Column("int", { name: "ApplicationID", nullable: true })
  applicationId: number | null;

  @Column("int", { name: "OTPUsageType", nullable: true })
  otpUsageType: number | null;

  @Column("datetime", { name: "DateTimeCreated", nullable: true })
  dateTimeCreated: Date | null;

  @Column("datetime", { name: "DateTimeExpired", nullable: true })
  dateTimeExpired: Date | null;

  @Column("tinyint", {
    name: "IsExpired",
    nullable: true,
    default: () => "(0)",
  })
  isExpired: number | null;

  @Column("tinyint", {
    name: "IsValidated",
    nullable: true,
    default: () => "(0)",
  })
  isValidated: number | null;

  @Column("int", { name: "ContactOptionID", nullable: true })
  contactOptionId: number | null;

  @Column("varchar", { name: "Value", nullable: true, length: 100 })
  value: string | null;

  @Column("varchar", { name: "UniqueKey", nullable: true, length: 50 })
  uniqueKey: string | null;

  @Column("datetime", { name: "UniqueKeyDateTimeCreated", nullable: true })
  uniqueKeyDateTimeCreated: Date | null;

  @Column("datetime", { name: "UniqueKeyDateTimeExpired", nullable: true })
  uniqueKeyDateTimeExpired: Date | null;

  @Column("tinyint", {
    name: "UniqueKeyIsExpired",
    nullable: true,
    default: () => "(0)",
  })
  uniqueKeyIsExpired: number | null;

  @Column("tinyint", {
    name: "UniqueKeyIsValidated",
    nullable: true,
    default: () => "(0)",
  })
  uniqueKeyIsValidated: number | null;
}
