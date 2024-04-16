import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("ExternalPersonLinkedAccount_pkey", ["id"], { unique: true })
@Entity("ExternalPersonLinkedAccount", { schema: "public" })
export class ExternalPersonLinkedAccount {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: string | null;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: string | null;

  @Column("bigint", { name: "AccountTypeID", nullable: true })
  accountTypeId: string | null;

  @Column("character varying", {
    name: "AccountNumber",
    nullable: true,
    length: 255,
  })
  accountNumber: string | null;

  @Column("character varying", {
    name: "AuthenticationToken",
    nullable: true,
    length: 255,
  })
  authenticationToken: string | null;

  @Column("integer", { name: "Status", nullable: true })
  status: number | null;

  @Column("time without time zone", { name: "DateCreated", nullable: true })
  dateCreated: string | null;
}
