import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { WalletScopeRules } from "./wallet.scope.rules.entity";
import { WalletScope } from "./wallet.scope.entity";

@Index("PK_WalletScopePerType", ["walletScopePerTypeId"], { unique: true })
@Entity("WalletScopePerType", { schema: "dbo", database: "TraxionPayCoreDB" })
export class WalletScopePerType {
  @PrimaryGeneratedColumn({ type: "int", name: "WalletScopePerTypeID" })
  walletScopePerTypeId: number;

  @Column("int", { name: "Value", nullable: true })
  value: number | null;

  @ManyToOne(
    () => WalletScopeRules,
    (walletScopeRules) => walletScopeRules.walletScopePerTypes
  )
  @JoinColumn([
    { name: "WalletScopeRulesID", referencedColumnName: "walletScopeRulesId" },
  ])
  walletScopeRules: WalletScopeRules;

  @ManyToOne(
    () => WalletScope,
    (walletScope) => walletScope.walletScopePerTypes
  )
  @JoinColumn([
    { name: "WalletScopeID", referencedColumnName: "walletScopeId" },
  ])
  walletScope: WalletScope;
}
