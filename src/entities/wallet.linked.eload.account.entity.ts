import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { WalletLinkedAccounts } from "./wallet.linked.accounts.entity";

@Index("PK_WalletLinkedEloadAccount", ["walletLinkedEloadAccountId"], {
  unique: true,
})
@Entity("WalletLinkedEloadAccount", { schema: "dbo", database: "TraxionPayCoreDB" })
export class WalletLinkedEloadAccount {
  @PrimaryGeneratedColumn({ type: "int", name: "WalletLinkedEloadAccountID" })
  walletLinkedEloadAccountId: number;

  @Column("varchar", { name: "FirstName", nullable: true, length: 100 })
  firstName: string | null;

  @Column("varchar", { name: "MiddleName", nullable: true, length: 100 })
  middleName: string | null;

  @Column("varchar", { name: "LastName", nullable: true, length: 100 })
  lastName: string | null;

  @Column("varchar", { name: "Code", nullable: true, length: 100 })
  code: string | null;

  @Column("varchar", { name: "Provider", nullable: true, length: 100 })
  provider: string | null;

  @Column("money", { name: "Amount", nullable: true })
  amount: number | null;

  @Column("int", { name: "AggregatorID", nullable: true })
  aggregatorId: number | null;

  @Column("varchar", { name: "AccountNumber", nullable: true, length: 255 })
  accountNumber: string | null;

  @ManyToOne(
    () => WalletLinkedAccounts,
    (walletLinkedAccounts) => walletLinkedAccounts.walletLinkedEloadAccounts
  )
  @JoinColumn([
    {
      name: "WalletLinkedAccountID",
      referencedColumnName: "walletLinkedAccountId",
    },
  ])
  walletLinkedAccount: WalletLinkedAccounts;
}
