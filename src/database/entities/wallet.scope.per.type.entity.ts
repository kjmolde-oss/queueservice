import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { WalletScope } from "./wallet.scope.entity";
import { WalletScopeRules } from "./wallet.scope.rules.entity";

@Index("PK_WalletScopePerType", ["id"], { unique: true })
@Entity("WalletScopePerType", { schema: "dbo" })
export class WalletScopePerType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("int", { name: "Value", nullable: true })
  value: number | null;

  @ManyToOne(
    () => WalletScope,
    (walletScope) => walletScope.walletScopePerTypes
  )
  @JoinColumn([{ name: "WalletScopeID", referencedColumnName: "id" }])
  walletScope: WalletScope;

  @Column("bigint", { name: "WalletScopeID", nullable: true })
  walletScopeId: number | null;

  @ManyToOne(
    () => WalletScopeRules,
    (walletScopeRules) => walletScopeRules.walletScopePerTypes
  )
  @JoinColumn([{ name: "WalletScopeRulesID", referencedColumnName: "id" }])
  walletScopeRules: WalletScopeRules;

  @Column("bigint", { name: "WalletScopeRulesID", nullable: true })
  walletScopeRulesId: number | null;
}
