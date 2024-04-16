import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PersonReferral_pkey", ["id"], { unique: true })
@Entity("PersonReferral", { schema: "public" })
export class PersonReferral {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: string | null;

  @Column("character varying", { name: "ReferralCode", length: 250 })
  referralCode: string;

  @Column("boolean", { name: "IsActive", nullable: true })
  isActive: boolean | null;

  @Column("time without time zone", { name: "DateTimeCreated", nullable: true })
  dateTimeCreated: string | null;

  @Column("character varying", { name: "Type", nullable: true, length: 250 })
  type: string | null;
}
