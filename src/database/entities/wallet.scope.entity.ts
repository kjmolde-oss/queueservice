import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Wallet } from "./wallet.entity";
import { WalletScopePerType } from "./wallet.scope.per.type.entity";

@Index("PK_WalletScope", ["id"], { unique: true })
@Entity("WalletScope", { schema: "dbo" })
export class WalletScope {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @OneToMany(() => Wallet, (wallet) => wallet.walletScope)
  wallets: Wallet[];

  @OneToMany(
    () => WalletScopePerType,
    (walletScopePerType) => walletScopePerType.walletScope
  )
  walletScopePerTypes: WalletScopePerType[];
}
