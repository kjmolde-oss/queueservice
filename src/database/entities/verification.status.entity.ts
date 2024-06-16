import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Wallet } from "./wallet.entity";
import { WalletPermissionPerVerifyType } from "./wallet.permission.per.verify.type.entity";

@Index("PK_VerificationStatus", ["id"], { unique: true })
@Entity("VerificationStatus", { schema: "dbo" })
export class VerificationStatus {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @OneToMany(() => Wallet, (wallet) => wallet.verificationStatus)
  wallets: Wallet[];

  @OneToMany(
    () => WalletPermissionPerVerifyType,
    (walletPermissionPerVerifyType) =>
      walletPermissionPerVerifyType.verificationStatus
  )
  walletPermissionPerVerifyTypes: WalletPermissionPerVerifyType[];
}
