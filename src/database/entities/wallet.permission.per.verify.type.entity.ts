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

@Index("PK_WalletPermissionPerVerifyType", ["id"], { unique: true })
@Entity("WalletPermissionPerVerifyType", { schema: "dbo" })
export class WalletPermissionPerVerifyType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("int", { name: "Value", nullable: true })
  value: number | null;

  @ManyToOne(
    () => VerificationStatus,
    (verificationStatus) => verificationStatus.walletPermissionPerVerifyTypes
  )
  @JoinColumn([{ name: "VerificationStatusID", referencedColumnName: "id" }])
  verificationStatus: VerificationStatus;

  @Column("bigint", { name: "VerificationStatusID", nullable: true })
  verificationStatusId: number | null;

  @ManyToOne(
    () => WalletPermission,
    (walletPermission) => walletPermission.walletPermissionPerVerifyTypes
  )
  @JoinColumn([{ name: "WalletPermissionID", referencedColumnName: "id" }])
  walletPermission: WalletPermission;

  @Column("bigint", { name: "WalletPermissionID", nullable: true })
  walletPermissionId: number | null;
}
