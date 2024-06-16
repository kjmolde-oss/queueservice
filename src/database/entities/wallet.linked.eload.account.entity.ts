import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { WalletLinkedAccounts } from "./wallet.linked.accounts.entity";
import { Aggregator } from "./aggregator.entity";

@Index("PK_WalletLinkedEloadAccount", ["id"], { unique: true })
@Entity("WalletLinkedEloadAccount", { schema: "dbo" })
export class WalletLinkedEloadAccount {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "FirstName", nullable: true, length: 150 })
  firstName: string | null;

  @Column("varchar", { name: "MiddleName", nullable: true, length: 150 })
  middleName: string | null;

  @Column("varchar", { name: "LastName", nullable: true, length: 150 })
  lastName: string | null;

  @Column("varchar", { name: "Code", nullable: true, length: 150 })
  code: string | null;

  @Column("varchar", { name: "Provider", nullable: true, length: 100 })
  provider: string | null;

  @Column("int", { name: "Amount", nullable: true })
  amount: number | null;

  @Column("varchar", { name: "AccountNumber", nullable: true, length: 255 })
  accountNumber: string | null;

  @ManyToOne(
    () => Aggregator,
    (aggregator) => aggregator.walletLinkedEloadAccounts
  )
  @JoinColumn([{ name: "AggregatorID", referencedColumnName: "id" }])
  aggregator: Aggregator;

  @Column("bigint", { name: "AggregatorID", nullable: true })
  aggregatorId: number | null;

  @ManyToOne(
    () => WalletLinkedAccounts,
    (walletLinkedAccounts) => walletLinkedAccounts.walletLinkedEloadAccounts
  )
  @JoinColumn([{ name: "WalletLinkedAccountID", referencedColumnName: "id" }])
  walletLinkedAccount: WalletLinkedAccounts;

  @Column("bigint", { name: "WalletLinkedAccountID", nullable: true })
  walletLinkedAccountId: number | null;
}
