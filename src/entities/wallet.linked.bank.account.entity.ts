import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { WalletLinkedAccounts } from "./wallet.linked.accounts.entity";

@Entity("WalletLinkedBankAccount", { schema: "dbo", database: "TraxionPayCoreDB" })
export class WalletLinkedBankAccount {
  @PrimaryGeneratedColumn({ type: "int", name: "WalletLinkedBankID" })
  walletLinkedBankId: number;

  @Column("varchar", { name: "BankAccountName", nullable: true, length: 255 })
  bankAccountName: string | null;

  @Column("varchar", {
    name: "BankAccountAlternateName",
    nullable: true,
    length: 255,
  })
  bankAccountAlternateName: string | null;

  @Column("varchar", { name: "BankName", nullable: true, length: 255 })
  bankName: string | null;

  @Column("int", { name: "BankAccountType", nullable: true })
  bankAccountType: number | null;

  @ManyToOne(
    () => WalletLinkedAccounts,
    (walletLinkedAccounts) => walletLinkedAccounts.walletLinkedBankAccounts
  )
  @JoinColumn([
    {
      name: "WalletLinkedAccountID",
      referencedColumnName: "walletLinkedAccountId",
    },
  ])
  walletLinkedAccount: WalletLinkedAccounts;
}
