import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { TransactionCategory } from "./transaction.category.entity";
import { TransactionCodeTypeRelation } from "./transaction.code.type.relation.entity";
import { TransactionFee } from "./transaction.fee.entity";
import { TransactionHeader } from "./transaction.header.entity";
import { WalletLinkedAccounts } from "./wallet.linked.accounts.entity";
import { MerchantMdr } from "./merchant.mdr.entity";
import { FundSource } from "./fund.source.entity";
import { Aggregator } from "./aggregator.entity";

@Index("PK_TransactionCode", ["id"], { unique: true })
@Entity("TransactionCode", { schema: "dbo" })
export class TransactionCode {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "TransactionCode", nullable: true, length: 50 })
  transactionCode: string | null;

  @Column("varchar", { name: "Alias", nullable: true, length: 100 })
  alias: string | null;
  
  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @Column("int", { name: "FilterCode", nullable: true })
  filterCode: number | null;

  @Column("int", { name: "TraxionPayFee", nullable: true })
  traxionPayFee: number | null;

  @OneToMany(() => MerchantMdr, (merchantMdr) => merchantMdr.transactionCode)
  merchantMdrs: MerchantMdr[];

  @ManyToOne(
    () => TransactionCategory,
    (transactionCategory) => transactionCategory.transactionCodes
  )
  @JoinColumn([{ name: "TransactionCategoryID", referencedColumnName: "id" }])
  transactionCategory: TransactionCategory;

  @Column("bigint", { name: "TransactionCategoryID", nullable: true })
  transactionCategoryId: number | null;

  @ManyToOne(() => FundSource, (fundSource) => fundSource.transactionCodes)
  @JoinColumn([{ name: "FundSourceTypeID", referencedColumnName: "id" }])
  fundSourceType: FundSource;

  @Column("bigint", { name: "FundSourceTypeID", nullable: true })
  fundSourceTypeId: number | null;

  @ManyToOne(() => FundSource, (fundSource) => fundSource.transactionCodes2)
  @JoinColumn([{ name: "FundDestinationTypeID", referencedColumnName: "id" }])
  fundDestinationType: FundSource;

  @Column("bigint", { name: "FundDestinationTypeID", nullable: true })
  fundDestinationTypeId: number | null;

  @ManyToOne(() => Aggregator, (aggregator) => aggregator.transactionCodes)
  @JoinColumn([{ name: "AggregatorID", referencedColumnName: "id" }])
  aggregator: Aggregator;

  @Column("bigint", { name: "AggregatorID", nullable: true })
  aggregatorId: number | null;

  @OneToMany(
    () => TransactionCodeTypeRelation,
    (transactionCodeTypeRelation) => transactionCodeTypeRelation.transactionCode
  )
  transactionCodeTypeRelations: TransactionCodeTypeRelation[];

  @OneToMany(
    () => TransactionFee,
    (transactionFee) => transactionFee.transactionCode
  )
  transactionFees: TransactionFee[];

  @OneToMany(
    () => TransactionHeader,
    (transactionHeader) => transactionHeader.transactionCode
  )
  transactionHeaders: TransactionHeader[];

  @OneToMany(
    () => WalletLinkedAccounts,
    (walletLinkedAccounts) => walletLinkedAccounts.transactionCode
  )
  walletLinkedAccounts: WalletLinkedAccounts[];
}
