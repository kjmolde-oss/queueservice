import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { WalletLinkedAccounts } from "./wallet.linked.accounts.entity";

@Index("PK_WalletLinkedAccountType", ["id"], { unique: true })
@Entity("WalletLinkedAccountType", { schema: "dbo" })
export class WalletLinkedAccountType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @OneToMany(
    () => WalletLinkedAccounts,
    (walletLinkedAccounts) => walletLinkedAccounts.walletLinkedAccountType
  )
  walletLinkedAccounts: WalletLinkedAccounts[];
}
