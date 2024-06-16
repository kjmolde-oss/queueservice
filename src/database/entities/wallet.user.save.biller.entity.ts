import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { WalletUserBiller } from "./wallet.user.biller.entity";

@Index("PK_WalletUserSaveBiller", ["id"], { unique: true })
@Entity("WalletUserSaveBiller", { schema: "dbo" })
export class WalletUserSaveBiller {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("int", { name: "Attribute", nullable: true })
  attribute: number | null;

  @Column("text", { name: "Value", nullable: true })
  value: string | null;

  @ManyToOne(
    () => WalletUserBiller,
    (walletUserBiller) => walletUserBiller.walletUserSaveBillers
  )
  @JoinColumn([{ name: "WalletUserBillerID", referencedColumnName: "id" }])
  walletUserBiller: WalletUserBiller;

  @Column("bigint", { name: "WalletUserBillerID", nullable: true })
  walletUserBillerId: number | null;
}
