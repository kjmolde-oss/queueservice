import { Column, Entity, Index, OneToMany } from "typeorm";
import { Wallet } from "./wallet.entity";
import { WalletPermissionPerVerifyType } from "./wallet.permission.per.verify.type.entity";

@Index("PK_VerificationStatus", ["verificationStatusId"], { unique: true })
@Entity("VerificationStatus", { schema: "dbo", database: "TraxionPayCoreDB" })
export class VerificationStatus {
  @Column("int", { primary: true, name: "VerificationStatusID" })
  verificationStatusId: number;

  @Column("varchar", { name: "Description", nullable: true, length: 200 })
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
