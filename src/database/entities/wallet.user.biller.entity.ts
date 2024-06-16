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
import { Biller } from "./biller.entity";
import { Institution } from "./institution.entity";

@Index("PK_WalletUserBiller", ["id"], { unique: true })
@Entity("WalletUserBiller", { schema: "dbo" })
export class WalletUserBiller {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("datetime", { name: "DateTimeRecorded", nullable: true })
  dateTimeRecorded: Date | null;

  @Column("int", { name: "Status", nullable: true })
  status: number | null;

  @ManyToOne(() => Wallet, (wallet) => wallet.walletUserBillers)
  @JoinColumn([{ name: "WalletID", referencedColumnName: "id" }])
  wallet: Wallet;

  @Column("bigint", { name: "WalletID", nullable: true })
  walletId: number | null;

  @ManyToOne(() => Biller, (biller) => biller.walletUserBillers)
  @JoinColumn([{ name: "BillerID", referencedColumnName: "id" }])
  biller: Biller;

  @Column("bigint", { name: "BillerID", nullable: true })
  billerId: number | null;

  @ManyToOne(() => Institution, (institution) => institution.walletUserBillers)
  @JoinColumn([{ name: "InstitutionID", referencedColumnName: "id" }])
  institution: Institution;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: number | null;

  @OneToMany(
    () => WalletUserSaveBiller,
    (walletUserSaveBiller) => walletUserSaveBiller.walletUserBiller
  )
  walletUserSaveBillers: WalletUserSaveBiller[];

  billerByWalletCode(): any {}
}
