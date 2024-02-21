import { Column, Entity, Index, OneToMany } from "typeorm";
import { Wallet } from "./wallet.entity";

@Index("PK_wallet_account_type", ["walletAccountTypeId"], { unique: true })
@Entity("WalletAccountType", { schema: "dbo", database: "TraxionPayCoreDB" })
export class WalletAccountType {
  @Column("int", { primary: true, name: "WalletAccountTypeId" })
  walletAccountTypeId: number;

  @Column("varchar", { name: "Name", nullable: true, length: 50 })
  name: string | null;

  @OneToMany(() => Wallet, (wallet) => wallet.walletAccountType)
  wallets: Wallet[];
}
