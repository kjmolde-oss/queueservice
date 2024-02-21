import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Wallet } from "./wallet.entity";

@Index("PK_CoopDeposit", ["coopDepositId"], { unique: true })
@Entity("CoopDeposit", { schema: "dbo", database: "TraxionPayCoreDB" })
export class CoopDeposit {
  @PrimaryGeneratedColumn({ type: "int", name: "CoopDepositID" })
  coopDepositId: number;

  @Column("varchar", { name: "UserWalletCode", nullable: true, length: 120 })
  userWalletCode: string | null;

  @Column("varchar", { name: "ReferenceNumber", nullable: true, length: 120 })
  referenceNumber: string | null;

  @Column("money", { name: "Amount", nullable: true })
  amount: number | null;

  @Column("nvarchar", { name: "DepositSlipImage", nullable: true })
  depositSlipImage: string | null;

  @ManyToOne(() => Wallet, (wallet) => wallet.coopDeposits)
  @JoinColumn([{ name: "WalletID", referencedColumnName: "walletId" }])
  wallet: Wallet;
}
