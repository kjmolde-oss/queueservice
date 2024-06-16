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
import { ProductAggregator } from "./product.aggregator.entity";
import { TokenThirdParty } from "./token.third.party.entity";
import { TransactionCode } from "./transaction.code.entity";
import { TransactionDetails } from "./transaction.details.entity";
import { TransactionDetailsTransfer } from "./transaction.details.transfer.entity";
import { TransactionFee } from "./transaction.fee.entity";
import { WalletLinkedEloadAccount } from "./wallet.linked.eload.account.entity";
import { AdditiveFee } from "./additive.fee.entity";
import { AggregatorAggregatorType } from "./aggregator.aggregator.type.entity";
import { AggregatorTrails } from "./aggregator.trails.entity";
import { InstitutionAggregator } from "./institution.aggregator.entity";
import { InstitutionAggregatorFeeDividend } from "./institution.aggregator.fee.dividend.entity";

@Index("PK_Aggregator", ["id"], { unique: true })
@Entity("Aggregator", { schema: "dbo" })
export class Aggregator {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("char", { name: "Code", nullable: true, length: 3 })
  code: string | null;

  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @Column("bit", { name: "IsActive", nullable: true })
  isActive: boolean | null;

  @OneToMany(() => AdditiveFee, (additiveFee) => additiveFee.aggregator)
  additiveFees: AdditiveFee[];

  @ManyToOne(() => Wallet, (wallet) => wallet.aggregators)
  @JoinColumn([{ name: "WalletID", referencedColumnName: "id" }])
  wallet: Wallet;

  @Column("bigint", { name: "WalletID", nullable: true })
  walletId: number | null;

  @OneToMany(
    () => AggregatorAggregatorType,
    (aggregatorAggregatorType) => aggregatorAggregatorType.aggregator
  )
  aggregatorAggregatorTypes: AggregatorAggregatorType[];

  @OneToMany(
    () => AggregatorTrails,
    (aggregatorTrails) => aggregatorTrails.aggregator
  )
  aggregatorTrails: AggregatorTrails[];

  @OneToMany(
    () => InstitutionAggregator,
    (institutionAggregator) => institutionAggregator.aggregator
  )
  institutionAggregators: InstitutionAggregator[];

  @OneToMany(
    () => InstitutionAggregatorFeeDividend,
    (institutionAggregatorFeeDividend) =>
      institutionAggregatorFeeDividend.aggregator
  )
  institutionAggregatorFeeDividends: InstitutionAggregatorFeeDividend[];

  @OneToMany(
    () => ProductAggregator,
    (productAggregator) => productAggregator.aggregator
  )
  productAggregators: ProductAggregator[];

  @OneToMany(
    () => TokenThirdParty,
    (tokenThirdParty) => tokenThirdParty.aggregator
  )
  tokenThirdParties: TokenThirdParty[];

  @OneToMany(
    () => TransactionCode,
    (transactionCode) => transactionCode.aggregator
  )
  transactionCodes: TransactionCode[];

  @OneToMany(
    () => TransactionDetails,
    (transactionDetails) => transactionDetails.aggregator
  )
  transactionDetails: TransactionDetails[];

  @OneToMany(
    () => TransactionDetailsTransfer,
    (transactionDetailsTransfer) => transactionDetailsTransfer.aggregator
  )
  transactionDetailsTransfers: TransactionDetailsTransfer[];

  @OneToMany(
    () => TransactionFee,
    (transactionFee) => transactionFee.aggregator
  )
  transactionFees: TransactionFee[];

  @OneToMany(
    () => WalletLinkedEloadAccount,
    (walletLinkedEloadAccount) => walletLinkedEloadAccount.aggregator
  )
  walletLinkedEloadAccounts: WalletLinkedEloadAccount[];
}
