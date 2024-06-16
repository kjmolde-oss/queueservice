import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { WalletPermissionPerVerifyType } from "./wallet.permission.per.verify.type.entity";

@Index("PK_WalletPermission", ["id"], { unique: true })
@Entity("WalletPermission", { schema: "dbo" })
export class WalletPermission {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @Column("varchar", { name: "Value", nullable: true, length: 255 })
  value: string | null;

  @OneToMany(
    () => WalletPermissionPerVerifyType,
    (walletPermissionPerVerifyType) =>
      walletPermissionPerVerifyType.walletPermission
  )
  walletPermissionPerVerifyTypes: WalletPermissionPerVerifyType[];
}
