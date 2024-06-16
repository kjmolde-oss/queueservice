import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Wallet } from "./wallet.entity";

@Index("PK_WalletAccountType", ["id"], { unique: true })
@Entity("WalletAccountType", { schema: "dbo" })
export class WalletAccountType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @OneToMany(() => Wallet, (wallet) => wallet.walletAccountType)
  wallets: Wallet[];
}
