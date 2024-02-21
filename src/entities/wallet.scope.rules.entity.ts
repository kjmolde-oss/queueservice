import { Column, Entity, Index, OneToMany } from "typeorm";
import { WalletScopePerType } from "./wallet.scope.per.type.entity";

@Index("PK_WalletScopeRules", ["walletScopeRulesId"], { unique: true })
@Entity("WalletScopeRules", { schema: "dbo", database: "TraxionPayCoreDB" })
export class WalletScopeRules {
  @Column("int", { primary: true, name: "WalletScopeRulesID" })
  walletScopeRulesId: number;

  @Column("varchar", { name: "Name", nullable: true, length: 250 })
  name: string | null;

  @Column("decimal", {
    name: "ScopeAmount",
    nullable: true,
    precision: 18,
    scale: 4,
  })
  scopeAmount: number | null;

  @OneToMany(
    () => WalletScopePerType,
    (walletScopePerType) => walletScopePerType.walletScopeRules
  )
  walletScopePerTypes: WalletScopePerType[];
}
