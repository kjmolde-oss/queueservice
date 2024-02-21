import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { WalletUserBiller } from "./wallet.user.biller.entity";

@Index("PK_WalletUserSaveBiller", ["walletUserSaveBillerId"], { unique: true })
@Entity("WalletUserSaveBiller", { schema: "dbo", database: "TraxionPayCoreDB" })
export class WalletUserSaveBiller {
  @PrimaryGeneratedColumn({ type: "int", name: "WalletUserSaveBillerID" })
  walletUserSaveBillerId: number;

  @Column("int", { name: "Attribute", nullable: true })
  attribute: number | null;

  @Column("nvarchar", { name: "Value", nullable: true })
  value: string | null;

  @ManyToOne(
    () => WalletUserBiller,
    (walletUserBiller) => walletUserBiller.walletUserSaveBillers
  )
  @JoinColumn([
    { name: "WalletUserBillerID", referencedColumnName: "walletUserBillerId" },
  ])
  walletUserBiller: WalletUserBiller;
}
