import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { AggregatorAggregatorType } from "./aggregator.aggregator.type.entity";
import { AggregatorTrails } from "./aggregator.trails.entity";
import { AggregatorWallet } from "./aggregator.wallet.entity";
import { InstitutionAggregator } from "./institution.aggregator.entity";
import { InstitutionAggregatorFeeDividend } from "./institution.aggregator.fee.dividend.entity";
import { TransactionDetails } from "./transaction.details.entity";
import { TransactionFee } from "./transaction.fee.entity";

@Index("PK_aggregator", ["aggregatorId"], { unique: true })
@Entity("Aggregator", { schema: "dbo", database: "TraxionPayCoreDB" })
export class Aggregator {
  @PrimaryGeneratedColumn({ type: "int", name: "AggregatorID" })
  aggregatorId: number;

  @Column("char", { name: "Code", nullable: true, length: 3 })
  code: string | null;

  @Column("varchar", { name: "Name", nullable: true, length: 100 })
  name: string | null;

  /*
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
    () => AggregatorWallet,
    (aggregatorWallet) => aggregatorWallet.aggregator
  )
  aggregatorWallets: AggregatorWallet[];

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
    () => TransactionDetails,
    (transactionDetails) => transactionDetails.aggregator
  )
  transactionDetails: TransactionDetails[];

  @OneToMany(
    () => TransactionFee,
    (transactionFee) => transactionFee.aggregator
  )
  transactionFees: TransactionFee[];
  */
}
