import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { WalletLinkedAccounts } from "./wallet.linked.accounts.entity";

@Index("PK_WalletLinkedAccountType", ["walletLinkedAccountTypeId"], {
  unique: true,
})
@Entity("WalletLinkedAccountType", { schema: "dbo", database: "TraxionPayCoreDB" })
export class WalletLinkedAccountType {
  @PrimaryGeneratedColumn({ type: "int", name: "WalletLinkedAccountTypeID" })
  walletLinkedAccountTypeId: number;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @OneToMany(
    () => WalletLinkedAccounts,
    (walletLinkedAccounts) => walletLinkedAccounts.walletLinkedAccountType
  )
  walletLinkedAccounts: WalletLinkedAccounts[];
}
