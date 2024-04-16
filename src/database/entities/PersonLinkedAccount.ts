import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PersonLinkedAccount_pkey", ["id"], { unique: true })
@Entity("PersonLinkedAccount", { schema: "public" })
export class PersonLinkedAccount {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: string | null;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: string | null;

  @Column("integer", { name: "AccountTypeID", nullable: true })
  accountTypeId: number | null;

  @Column("character varying", {
    name: "AccountName",
    nullable: true,
    length: 200,
  })
  accountName: string | null;

  @Column("character varying", {
    name: "AccountNumber",
    nullable: true,
    length: 50,
  })
  accountNumber: string | null;

  @Column("integer", { name: "Balance", nullable: true })
  balance: number | null;

  @Column("time without time zone", {
    name: "DateLastUppdated",
    nullable: true,
  })
  dateLastUppdated: string | null;

  @Column("character varying", {
    name: "AuthenticationToken",
    nullable: true,
    length: 128,
  })
  authenticationToken: string | null;

  @Column("boolean", { name: "IsActive", nullable: true })
  isActive: boolean | null;
}
