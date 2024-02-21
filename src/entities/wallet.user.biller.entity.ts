import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Wallet } from "./wallet.entity";
import { WalletUserSaveBiller } from "./wallet.user.save.biller.entity";

@Index("PK_WalletUserBiller", ["walletUserBillerId"], { unique: true })
@Entity("WalletUserBiller", { schema: "dbo", database: "TraxionPayCoreDB" })
export class WalletUserBiller {
  @PrimaryGeneratedColumn({ type: "int", name: "WalletUserBillerID" })
  walletUserBillerId: number;

  @Column("int", { name: "BillerID", nullable: true })
  billerId: number | null;

  @Column("int", { name: "InstitutionID", nullable: true })
  institutionId: number | null;

  @Column("datetime", { name: "DateTimeRecorded", nullable: true })
  dateTimeRecorded: Date | null;

  @Column("int", { name: "Status", nullable: true, default: () => "(1)" })
  status: number | null;

  @ManyToOne(() => Wallet, (wallet) => wallet.walletUserBillers)
  @JoinColumn([{ name: "WalletID", referencedColumnName: "walletId" }])
  wallet: Wallet;

  @OneToMany(
    () => WalletUserSaveBiller,
    (walletUserSaveBiller) => walletUserSaveBiller.walletUserBiller
  )
  walletUserSaveBillers: WalletUserSaveBiller[];
}
