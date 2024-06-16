import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { WalletScopePerType } from "./wallet.scope.per.type.entity";

@Index("PK_WalletScopeRules", ["id"], { unique: true })
@Entity("WalletScopeRules", { schema: "dbo" })
export class WalletScopeRules {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @Column("int", { name: "ScopeAmount", nullable: true })
  scopeAmount: number | null;

  @OneToMany(
    () => WalletScopePerType,
    (walletScopePerType) => walletScopePerType.walletScopeRules
  )
  walletScopePerTypes: WalletScopePerType[];
}
