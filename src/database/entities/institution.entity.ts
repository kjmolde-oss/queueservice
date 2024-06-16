import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { ParticipantBanks } from "./participant.banks.entity";
import { PaymentMethod } from "./payment.method.entity";
import { PaymePaymentMethod } from "./payme.payment.method.entity";
import { PersonLinkedAccount } from "./person.linked.account.entity";
import { SettlementBank } from "./settlement.bank.entity";
import { TransactionDetails } from "./transaction.details.entity";
import { TransactionFee } from "./transaction.fee.entity";
import { WalletBankAccount } from "./wallet.bank.account.entity";
import { WalletLinkedAccounts } from "./wallet.linked.accounts.entity";
import { WalletUserBiller } from "./wallet.user.biller.entity";
import { AggregatorTrails } from "./aggregator.trails.entity";
import { Biller } from "./biller.entity";
import { Brand } from "./brand.entity";
import { ExternalPersonLinkedAccount } from "./external.person.linked.account.entity";
import { InstitutionAccountType } from "./institution.account.type.entity";
import { InstitutionAggregator } from "./institution.aggregator.entity";
import { InstitutionAggregatorFeeDividend } from "./institution.aggregator.fee.dividend.entity";
import { MerchantBiller } from "./merchant.biller.entity";
import { MerchantInstitution } from "./merchant.institution.entity";
import { OverTheCounter } from "./over.the.counter.entity";

@Index("PK_Institution", ["id"], { unique: true })
@Entity("Institution", { schema: "dbo" })
export class Institution {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "InstitutionCode", nullable: true, length: 150 })
  institutionCode: string | null;

  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @Column("varchar", { name: "BIC", nullable: true, length: 11 })
  bic: string | null;

  @Column("varchar", { name: "BRSTN", nullable: true, length: 9 })
  brstn: string | null;

  @Column("bigint", { name: "InstitutionTypeId", nullable: true })
  institutionTypeId: string | null;

  @Column("bit", { name: "IsActive", nullable: true })
  isActive: boolean | null;

  @Column("bit", { name: "IsInstapayAvailable", nullable: true })
  isInstapayAvailable: boolean | null;

  @Column("bit", { name: "IsSending", nullable: true })
  isSending: boolean | null;

  @Column("bit", { name: "IsReceiving", nullable: true })
  isReceiving: boolean | null;

  @Column("varchar", { name: "BankCode", nullable: true, length: 100 })
  bankCode: string | null;

  @Column("bit", { name: "IsQRPHAvailable", nullable: true })
  isQrphAvailable: boolean | null;

  @Column("bit", { name: "IsQRPHEnabled", nullable: true })
  isQrphEnabled: boolean | null;

  @OneToMany(
    () => AggregatorTrails,
    (aggregatorTrails) => aggregatorTrails.institution
  )
  aggregatorTrails: AggregatorTrails[];

  @OneToMany(() => Biller, (biller) => biller.institution)
  billers: Biller[];

  @OneToMany(() => Brand, (brand) => brand.institution)
  brands: Brand[];

  @OneToMany(
    () => ExternalPersonLinkedAccount,
    (externalPersonLinkedAccount) => externalPersonLinkedAccount.institution
  )
  externalPersonLinkedAccounts: ExternalPersonLinkedAccount[];

  @OneToMany(
    () => InstitutionAccountType,
    (institutionAccountType) => institutionAccountType.institution
  )
  institutionAccountTypes: InstitutionAccountType[];

  @OneToMany(
    () => InstitutionAggregator,
    (institutionAggregator) => institutionAggregator.institution
  )
  institutionAggregators: InstitutionAggregator[];

  @OneToMany(
    () => InstitutionAggregatorFeeDividend,
    (institutionAggregatorFeeDividend) =>
      institutionAggregatorFeeDividend.institution
  )
  institutionAggregatorFeeDividends: InstitutionAggregatorFeeDividend[];

  @OneToMany(
    () => MerchantBiller,
    (merchantBiller) => merchantBiller.institution
  )
  merchantBillers: MerchantBiller[];

  @OneToMany(
    () => MerchantInstitution,
    (merchantInstitution) => merchantInstitution.institution
  )
  merchantInstitutions: MerchantInstitution[];

  @OneToMany(
    () => OverTheCounter,
    (overTheCounter) => overTheCounter.institution
  )
  overTheCounters: OverTheCounter[];

  @OneToMany(
    () => ParticipantBanks,
    (participantBanks) => participantBanks.institution
  )
  participantBanks: ParticipantBanks[];

  @OneToMany(() => PaymentMethod, (paymentMethod) => paymentMethod.institution)
  paymentMethods: PaymentMethod[];

  @OneToMany(
    () => PaymePaymentMethod,
    (paymePaymentMethod) => paymePaymentMethod.institution
  )
  paymePaymentMethods: PaymePaymentMethod[];

  @OneToMany(
    () => PersonLinkedAccount,
    (personLinkedAccount) => personLinkedAccount.institution
  )
  personLinkedAccounts: PersonLinkedAccount[];

  @OneToMany(
    () => SettlementBank,
    (settlementBank) => settlementBank.institution
  )
  settlementBanks: SettlementBank[];

  @OneToMany(
    () => TransactionDetails,
    (transactionDetails) => transactionDetails.institution
  )
  transactionDetails: TransactionDetails[];

  @OneToMany(
    () => TransactionFee,
    (transactionFee) => transactionFee.institution
  )
  transactionFees: TransactionFee[];

  @OneToMany(
    () => WalletBankAccount,
    (walletBankAccount) => walletBankAccount.institution
  )
  walletBankAccounts: WalletBankAccount[];

  @OneToMany(
    () => WalletLinkedAccounts,
    (walletLinkedAccounts) => walletLinkedAccounts.institution
  )
  walletLinkedAccounts: WalletLinkedAccounts[];

  @OneToMany(
    () => WalletUserBiller,
    (walletUserBiller) => walletUserBiller.institution
  )
  walletUserBillers: WalletUserBiller[];
}
