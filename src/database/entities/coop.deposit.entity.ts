import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Wallet } from "./wallet.entity";

@Index("PK_CoopDeposit", ["id"], { unique: true })
@Entity("CoopDeposit", { schema: "dbo" })
export class CoopDeposit {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "UserWalletCode", nullable: true, length: 150 })
  userWalletCode: string | null;

  @Column("varchar", { name: "ReferenceNumber", nullable: true, length: 150 })
  referenceNumber: string | null;

  @Column("int", { name: "Amount", nullable: true })
  amount: number | null;

  @Column("text", { name: "DepositSlipImage", nullable: true })
  depositSlipImage: string | null;

  @ManyToOne(() => Wallet, (wallet) => wallet.coopDeposits)
  @JoinColumn([{ name: "WalletID", referencedColumnName: "id" }])
  wallet: Wallet;

  @Column("bigint", { name: "WalletID", nullable: true })
  walletId: number | null;
}
