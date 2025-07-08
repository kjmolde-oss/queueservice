import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Aggregator } from "./aggregator.entity";
import { TransactionDetails } from "./transaction.details.entity";
import { Person } from "./person.entity";
import { WalletAccountType } from "./wallet.account.type.entity";
import { VerificationStatus } from "./verification.status.entity";
import { WalletScope } from "./wallet.scope.entity";
import { WalletBankAccount } from "./wallet.bank.account.entity";
import { WalletLinkedAccounts } from "./wallet.linked.accounts.entity";
import { WalletUserBiller } from "./wallet.user.biller.entity";
import { AggregatorInquiry } from "./aggregator.inquiry.entity";
import { CoopDeposit } from "./coop.deposit.entity";
import { Ledger } from "./ledger.entity";
import { TransactionSave } from "./transaction.save.entity";

@Index("PK_Wallet", ["id"], { unique: true })
@Entity("Wallet", { schema: "dbo" })
export class Wallet {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "WalletCode", nullable: true, length: 150 })
  walletCode: string | null;

  @Column("varchar", { name: "AccountNumber", nullable: true, length: 150 })
  accountNumber: string | null;

  @Column("bigint", { name: "CurrentBalance", nullable: true })
  currentBalance: number | null;

  @Column("bigint", { name: "AvailableBalance", nullable: true })
  availableBalance: number | null;

  @Column("bit", { name: "IsSubWallet", nullable: true })
  isSubWallet: boolean | null;

  @Column("bigint", { name: "ParentWalletID", nullable: true })
  parentWalletId: string | null;

  @Column("varchar", { name: "Remarks", nullable: true, length: 255 })
  remarks: string | null;

  @OneToMany(() => Aggregator, (aggregator) => aggregator.wallet)
  aggregators: Aggregator[];

  @OneToMany(
    () => AggregatorInquiry,
    (aggregatorInquiry) => aggregatorInquiry.wallet
  )
  aggregatorInquiries: AggregatorInquiry[];

  @OneToMany(() => CoopDeposit, (coopDeposit) => coopDeposit.wallet)
  coopDeposits: CoopDeposit[];

  @OneToMany(() => Ledger, (ledger) => ledger.wallet)
  ledgers: Ledger[];

  @OneToMany(
    () => TransactionDetails,
    (transactionDetails) => transactionDetails.creditToWallet
  )
  transactionDetails: TransactionDetails[];

  @OneToMany(
    () => TransactionDetails,
    (transactionDetails) => transactionDetails.debitFromWallet
  )
  transactionDetails2: TransactionDetails[];

  @OneToMany(() => TransactionSave, (transactionSave) => transactionSave.wallet)
  transactionSaves: TransactionSave[];

  @ManyToOne(() => Person, (person) => person.wallets)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "id" }])
  person: Person;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: number | null;

  @ManyToOne(
    () => WalletAccountType,
    (walletAccountType) => walletAccountType.wallets
  )
  @JoinColumn([{ name: "WalletAccountTypeID", referencedColumnName: "id" }])
  walletAccountType: WalletAccountType;

  @Column("bigint", { name: "WalletAccountTypeID", nullable: true })
  walletAccountTypeID: number | null;

  @ManyToOne(
    () => VerificationStatus,
    (verificationStatus) => verificationStatus.wallets
  )
  @JoinColumn([{ name: "VerificationStatusID", referencedColumnName: "id" }])
  verificationStatus: VerificationStatus;

  @Column("bigint", { name: "VerificationStatusID", nullable: true })
  verificationStatusId: number | null;

  @ManyToOne(() => WalletScope, (walletScope) => walletScope.wallets)
  @JoinColumn([{ name: "WalletScopeID", referencedColumnName: "id" }])
  walletScope: WalletScope;

  @Column("bigint", { name: "WalletScopeID", nullable: true })
  walletScopeId: number | null;

  @OneToMany(
    () => WalletBankAccount,
    (walletBankAccount) => walletBankAccount.wallet
  )
  walletBankAccounts: WalletBankAccount[];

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
