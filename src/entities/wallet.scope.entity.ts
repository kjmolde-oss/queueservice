import { Column, Entity, Index, OneToMany } from "typeorm";
import { Wallet } from "./wallet.entity";
import { WalletScopePerType } from "./wallet.scope.per.type.entity";

@Index("PK_WalletUserScope", ["walletScopeId"], { unique: true })
@Entity("WalletScope", { schema: "dbo", database: "TraxionPayCoreDB" })
export class WalletScope {
  @Column("int", { primary: true, name: "WalletScopeID" })
  walletScopeId: number;

  @Column("varchar", { name: "Description", nullable: true, length: 250 })
  description: string | null;

  @OneToMany(() => Wallet, (wallet) => wallet.walletScope)
  wallets: Wallet[];

  @OneToMany(
    () => WalletScopePerType,
    (walletScopePerType) => walletScopePerType.walletScope
  )
  walletScopePerTypes: WalletScopePerType[];
}
