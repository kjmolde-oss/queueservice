import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { VerificationStatus } from "./verification.status.entity";
import { WalletPermission } from "./wallet.permission.entity";

@Index(
  "PK_WalletPermissionPerVerifyType",
  ["walletPermissionPerVerifyTypeId"],
  { unique: true }
)
@Entity("WalletPermissionPerVerifyType", { schema: "dbo", database: "TraxionPayCoreDB" })
export class WalletPermissionPerVerifyType {
  @PrimaryGeneratedColumn({
    type: "int",
    name: "WalletPermissionPerVerifyTypeID",
  })
  walletPermissionPerVerifyTypeId: number;

  @Column("int", { name: "Value", nullable: true })
  value: number | null;

  @ManyToOne(
    () => VerificationStatus,
    (verificationStatus) => verificationStatus.walletPermissionPerVerifyTypes
  )
  @JoinColumn([
    {
      name: "VerificationStatusID",
      referencedColumnName: "verificationStatusId",
    },
  ])
  verificationStatus: VerificationStatus;

  @ManyToOne(
    () => WalletPermission,
    (walletPermission) => walletPermission.walletPermissionPerVerifyTypes
  )
  @JoinColumn([
    { name: "WalletPermissionID", referencedColumnName: "walletPermissionId" },
  ])
  walletPermission: WalletPermission;
}
