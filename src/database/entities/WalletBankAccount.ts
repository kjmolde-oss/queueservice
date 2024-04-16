import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("WalletBankAccount_pkey", ["id"], { unique: true })
@Entity("WalletBankAccount", { schema: "public" })
export class WalletBankAccount {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "WalletID", nullable: true })
  walletId: string | null;

  @Column("integer", { name: "Status", nullable: true })
  status: number | null;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: string | null;

  @Column("character varying", {
    name: "BankAccountNumber",
    nullable: true,
    length: 255,
  })
  bankAccountNumber: string | null;

  @Column("time without time zone", { name: "DATETIMECreated", nullable: true })
  datetimeCreated: string | null;

  @Column("integer", { name: "BankAccountType", nullable: true })
  bankAccountType: number | null;

  @Column("character varying", {
    name: "BankAccountName",
    nullable: true,
    length: 255,
  })
  bankAccountName: string | null;

  @Column("character varying", {
    name: "AlternateName",
    nullable: true,
    length: 255,
  })
  alternateName: string | null;
}
