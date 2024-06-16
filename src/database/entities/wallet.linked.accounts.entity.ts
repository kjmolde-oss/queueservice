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
import { Institution } from "./institution.entity";

@Index("PK_WalletLinkedAccounts", ["id"], { unique: true })
@Entity("WalletLinkedAccounts", { schema: "dbo" })
export class WalletLinkedAccounts {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", {
    name: "LinkedAccountValue",
    nullable: true,
    length: 255,
  })
  linkedAccountValue: string | null;

  @Column("datetime", { name: "DateTimeCreated", nullable: true })
  dateTimeCreated: Date | null;

  @ManyToOne(() => Wallet, (wallet) => wallet.walletLinkedAccounts)
  @JoinColumn([{ name: "WalletID", referencedColumnName: "id" }])
  wallet: Wallet;

  @Column("bigint", { name: "WalletID", nullable: true })
  walletId: number | null;

  @ManyToOne(
    () => Institution,
    (institution) => institution.walletLinkedAccounts
  )
  @JoinColumn([{ name: "InstitutionID", referencedColumnName: "id" }])
  institution: Institution;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: number | null;

  @ManyToOne(
    () => WalletLinkedAccountType,
    (walletLinkedAccountType) => walletLinkedAccountType.walletLinkedAccounts
  )
  @JoinColumn([
    { name: "WalletLinkedAccountTypeID", referencedColumnName: "id" },
  ])
  walletLinkedAccountType: WalletLinkedAccountType;

  @Column("bigint", { name: "WalletLinkedAccountTypeID", nullable: true })
  walletLinkedAccountTypeId: number | null;

  @ManyToOne(
    () => TransactionCode,
    (transactionCode) => transactionCode.walletLinkedAccounts
  )
  @JoinColumn([{ name: "TransactionCodeID", referencedColumnName: "id" }])
  transactionCode: TransactionCode;

  @Column("bigint", { name: "TransactionCodeID", nullable: true })
  transactionCodeId: number | null;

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
