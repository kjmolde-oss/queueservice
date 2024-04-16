import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("WalletLinkedBankAccount_pkey", ["id"], { unique: true })
@Entity("WalletLinkedBankAccount", { schema: "public" })
export class WalletLinkedBankAccount {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "BankAccountName",
    nullable: true,
    length: 255,
  })
  bankAccountName: string | null;

  @Column("character varying", {
    name: "BankAccountAlternateName",
    nullable: true,
    length: 255,
  })
  bankAccountAlternateName: string | null;

  @Column("character varying", {
    name: "BankName",
    nullable: true,
    length: 255,
  })
  bankName: string | null;

  @Column("bigint", { name: "WalletLinkedAccountID", nullable: true })
  walletLinkedAccountId: string | null;

  @Column("bigint", { name: "BankAccountType", nullable: true })
  bankAccountType: string | null;
}
