import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("Wallet_pkey", ["id"], { unique: true })
@Entity("Wallet", { schema: "public" })
export class Wallet {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "WalletCode", length: 50 })
  walletCode: string;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: string | null;

  @Column("character varying", {
    name: "AccountNumber",
    nullable: true,
    length: 50,
  })
  accountNumber: string | null;

  @Column("bigint", { name: "WalletAccountTypeId", nullable: true })
  walletAccountTypeId: string | null;

  @Column("integer", { name: "CurrentBalance", nullable: true })
  currentBalance: number | null;

  @Column("integer", { name: "AvailableBalance", nullable: true })
  availableBalance: number | null;

  @Column("integer", { name: "VerificationStatusID", nullable: true })
  verificationStatusId: number | null;

  @Column("bigint", { name: "WalletScopeID", nullable: true })
  walletScopeId: string | null;

  @Column("boolean", { name: "IsSubWallet", nullable: true })
  isSubWallet: boolean | null;

  @Column("bigint", { name: "ParentWalletID", nullable: true })
  parentWalletId: string | null;

  @Column("character varying", { name: "Remarks", nullable: true, length: 255 })
  remarks: string | null;
}
