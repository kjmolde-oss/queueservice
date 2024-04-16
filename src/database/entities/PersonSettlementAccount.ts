import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PersonSettlementAccount_pkey", ["id"], { unique: true })
@Entity("PersonSettlementAccount", { schema: "public" })
export class PersonSettlementAccount {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "PersonCode",
    nullable: true,
    length: 128,
  })
  personCode: string | null;

  @Column("character varying", {
    name: "InstitutionCode",
    nullable: true,
    length: 10,
  })
  institutionCode: string | null;

  @Column("character varying", {
    name: "AccountName",
    nullable: true,
    length: 50,
  })
  accountName: string | null;

  @Column("character varying", {
    name: "AccountNumber",
    nullable: true,
    length: 20,
  })
  accountNumber: string | null;

  @Column("boolean", { name: "IsActive", nullable: true })
  isActive: boolean | null;
}
