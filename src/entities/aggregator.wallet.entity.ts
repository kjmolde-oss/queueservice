import {
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Aggregator } from "./aggregator.entity";
import { Wallet } from "./wallet.entity";

@Index("PK_AggregatorWallet", ["aggregatorWalletId"], { unique: true })
@Entity("AggregatorWallet", { schema: "dbo", database: "TraxionPayCoreDB" })
export class AggregatorWallet {
  @PrimaryGeneratedColumn({ type: "int", name: "AggregatorWalletID" })
  aggregatorWalletId: number;

  /*
  @ManyToOne(() => Aggregator, (aggregator) => aggregator.aggregatorWallets)
  @JoinColumn([{ name: "AggregatorID", referencedColumnName: "aggregatorId" }])
  aggregator: Aggregator;

  @ManyToOne(() => Wallet, (wallet) => wallet.aggregatorWallets)
  @JoinColumn([{ name: "WalletID", referencedColumnName: "walletId" }])
  wallet: Wallet;
  */
}
