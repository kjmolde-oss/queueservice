import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PersonLinkedLoanAccount_pkey", ["id"], { unique: true })
@Entity("PersonLinkedLoanAccount", { schema: "public" })
export class PersonLinkedLoanAccount {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: string | null;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: string | null;

  @Column("character varying", {
    name: "AccountNumber",
    nullable: true,
    length: 200,
  })
  accountNumber: string | null;

  @Column("bigint", { name: "AccountTypeID", nullable: true })
  accountTypeId: string | null;

  @Column("character varying", {
    name: "ProductType",
    nullable: true,
    length: 255,
  })
  productType: string | null;

  @Column("integer", { name: "OutstandingBalance", nullable: true })
  outstandingBalance: number | null;

  @Column("integer", { name: "TotalDueAmount", nullable: true })
  totalDueAmount: number | null;

  @Column("time without time zone", { name: "DateLastUpdated", nullable: true })
  dateLastUpdated: string | null;

  @Column("character varying", {
    name: "AuthenticationToken",
    nullable: true,
    length: 128,
  })
  authenticationToken: string | null;

  @Column("boolean", { name: "IsActive", nullable: true })
  isActive: boolean | null;
}
