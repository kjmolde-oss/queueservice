import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { AggregatorWallet } from "./aggregator.wallet.entity";
import { CoopDeposit } from "./coop.deposit.entity";
import { MerchantWallet } from "./merchant.wallet.entity";
import { TransactionDetails } from "./transaction.details.entity";
import { TransactionHeader } from "./transaction.header.entity";
import { TransactionSave } from "./transaction.save.entity";
import { Person } from "./person.entity";
import { VerificationStatus } from "./verification.status.entity";
import { WalletAccountType } from "./wallet.account.type.entity";
import { WalletScope } from "./wallet.scope.entity";
import { WalletLinkedAccounts } from "./wallet.linked.accounts.entity";
import { WalletUserBiller } from "./wallet.user.biller.entity";

@Index("IX_wallet", ["walletCode"], { unique: true })
@Index("IX_Wallet_AccountNumber", ["accountNumber"], {})
@Index("IX_Wallet_PersonID", ["personId"], {})
@Index("PK_wallet", ["walletId"], { unique: true })
@Entity("Wallet", { schema: "dbo", database: "TraxionPayCoreDB" })
export class Wallet {
  @PrimaryGeneratedColumn({ type: "bigint", name: "WalletID" })
  walletId: string;

  @Column("varchar", { name: "WalletCode", unique: true, length: 25 })
  walletCode: string;

  @Column("int", { name: "PersonID", nullable: true })
  personId: number | null;

  @Column("varchar", { name: "AccountNumber", nullable: true, length: 20 })
  accountNumber: string | null;

  @Column("money", {
    name: "CurrentBalance",
    nullable: true,
    default: () => "(0)",
  })
  currentBalance: number | null;

  @Column("money", {
    name: "AvailableBalance",
    nullable: true,
    default: () => "(0)",
  })
  availableBalance: number | null;

  @Column("tinyint", {
    name: "IsSubWallet",
    nullable: true,
    default: () => "(0)",
  })
  isSubWallet: number | null;

  @Column("varchar", { name: "ParentWalletCode", nullable: true, length: 25 })
  parentWalletCode: string | null;

  @Column("varchar", { name: "Remarks", nullable: true, length: 255 })
  remarks: string | null;

  /*
  @OneToMany(
    () => AggregatorWallet,
    (aggregatorWallet) => aggregatorWallet.wallet
  )
  aggregatorWallets: AggregatorWallet[];
  */

  @OneToMany(() => CoopDeposit, (coopDeposit) => coopDeposit.wallet)
  coopDeposits: CoopDeposit[];

  @OneToMany(() => MerchantWallet, (merchantWallet) => merchantWallet.wallet)
  merchantWallets: MerchantWallet[];

  @OneToMany(
    () => TransactionDetails,
    (transactionDetails) => transactionDetails.creditToWallet
  )
  transactionDetails: TransactionDetails[];

  @OneToMany(
    () => TransactionHeader,
    (transactionHeader) => transactionHeader.debitFromWallet
  )
  transactionHeaders: TransactionHeader[];

  @OneToMany(() => TransactionSave, (transactionSave) => transactionSave.wallet)
  transactionSaves: TransactionSave[];

  @ManyToOne(() => Person, (person) => person.wallets)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "personId" }])
  person: Person;

  @ManyToOne(
    () => VerificationStatus,
    (verificationStatus) => verificationStatus.wallets
  )
  @JoinColumn([
    {
      name: "VerificationStatusId",
      referencedColumnName: "verificationStatusId",
    },
  ])
  verificationStatus: VerificationStatus;

  @ManyToOne(
    () => WalletAccountType,
    (walletAccountType) => walletAccountType.wallets
  )
  @JoinColumn([
    {
      name: "WalletAccountTypeId",
      referencedColumnName: "walletAccountTypeId",
    },
  ])
  walletAccountType: WalletAccountType;

  @ManyToOne(() => WalletScope, (walletScope) => walletScope.wallets)
  @JoinColumn([
    { name: "WalletScopeID", referencedColumnName: "walletScopeId" },
  ])
  walletScope: WalletScope;

  @OneToMany(
    () => WalletLinkedAccounts,
    (walletLinkedAccounts) => walletLinkedAccounts.wallet
  )
  walletLinkedAccounts: WalletLinkedAccounts[];

  @OneToMany(
    () => WalletUserBiller,
    (walletUserBiller) => walletUserBiller.wallet
  )
  walletUserBillers: WalletUserBiller[];
}
