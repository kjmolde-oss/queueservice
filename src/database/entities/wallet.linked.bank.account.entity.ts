import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { WalletLinkedAccounts } from "./wallet.linked.accounts.entity";

@Index("PK_WalletLinkedBankAccount", ["id"], { unique: true })
@Entity("WalletLinkedBankAccount", { schema: "dbo" })
export class WalletLinkedBankAccount {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "BankAccountName", nullable: true, length: 150 })
  bankAccountName: string | null;

  @Column("varchar", {
    name: "BankAccountAlternateName",
    nullable: true,
    length: 255,
  })
  bankAccountAlternateName: string | null;

  @Column("varchar", { name: "BankName", nullable: true, length: 255 })
  bankName: string | null;

  @Column("bigint", { name: "BankAccountType", nullable: true })
  bankAccountType: string | null;

  @ManyToOne(
    () => WalletLinkedAccounts,
    (walletLinkedAccounts) => walletLinkedAccounts.walletLinkedBankAccounts
  )
  @JoinColumn([{ name: "WalletLinkedAccountID", referencedColumnName: "id" }])
  walletLinkedAccount: WalletLinkedAccounts;

  @Column("bigint", { name: "WalletLinkedAccountID", nullable: true })
  walletLinkedAccountId: number | null;
}
