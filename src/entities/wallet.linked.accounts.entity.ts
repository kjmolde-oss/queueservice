import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Wallet } from "./wallet.entity";
import { WalletLinkedAccountType } from "./wallet.linked.account.type.entity";
import { TransactionCode } from "./transaction.code.entity";
import { WalletLinkedBankAccount } from "./wallet.linked.bank.account.entity";
import { WalletLinkedEloadAccount } from "./wallet.linked.eload.account.entity";

@Index("PK_WalletLinkedAccounts", ["walletLinkedAccountId"], { unique: true })
@Entity("WalletLinkedAccounts", { schema: "dbo", database: "TraxionPayCoreDB" })
export class WalletLinkedAccounts {
  @PrimaryGeneratedColumn({ type: "int", name: "WalletLinkedAccountID" })
  walletLinkedAccountId: number;

  @Column("int", { name: "InstitutionID", nullable: true })
  institutionId: number | null;

  @Column("varchar", {
    name: "LinkedAccountValue",
    nullable: true,
    length: 255,
  })
  linkedAccountValue: string | null;

  @Column("datetime", { name: "DateTimeCreated", nullable: true })
  dateTimeCreated: Date | null;

  @ManyToOne(() => Wallet, (wallet) => wallet.walletLinkedAccounts)
  @JoinColumn([{ name: "WalletID", referencedColumnName: "walletId" }])
  wallet: Wallet;

  @ManyToOne(
    () => WalletLinkedAccountType,
    (walletLinkedAccountType) => walletLinkedAccountType.walletLinkedAccounts
  )
  @JoinColumn([
    {
      name: "WalletLinkedAccountTypeID",
      referencedColumnName: "walletLinkedAccountTypeId",
    },
  ])
  walletLinkedAccountType: WalletLinkedAccountType;

  @ManyToOne(
    () => TransactionCode,
    (transactionCode) => transactionCode.walletLinkedAccounts
  )
  @JoinColumn([
    { name: "TransactionCodeID", referencedColumnName: "transactionCodeId" },
  ])
  transactionCode: TransactionCode;

  @OneToMany(
    () => WalletLinkedBankAccount,
    (walletLinkedBankAccount) => walletLinkedBankAccount.walletLinkedAccount
  )
  walletLinkedBankAccounts: WalletLinkedBankAccount[];

  @OneToMany(
    () => WalletLinkedEloadAccount,
    (walletLinkedEloadAccount) => walletLinkedEloadAccount.walletLinkedAccount
  )
  walletLinkedEloadAccounts: WalletLinkedEloadAccount[];
}
