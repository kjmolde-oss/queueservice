import { Column, Entity, Index, OneToMany } from "typeorm";
import { WalletPermissionPerVerifyType } from "./wallet.permission.per.verify.type.entity";

@Index("PK_WalletPermission", ["walletPermissionId"], { unique: true })
@Entity("WalletPermission", { schema: "dbo", database: "TraxionPayCoreDB" })
export class WalletPermission {
  @Column("int", { primary: true, name: "WalletPermissionID" })
  walletPermissionId: number;

  @Column("varchar", { name: "Name", nullable: true, length: 200 })
  name: string | null;

  @Column("varchar", { name: "Description", nullable: true, length: 200 })
  description: string | null;

  @Column("varchar", { name: "Value", nullable: true, length: 200 })
  value: string | null;

  @OneToMany(
    () => WalletPermissionPerVerifyType,
    (walletPermissionPerVerifyType) =>
      walletPermissionPerVerifyType.walletPermission
  )
  walletPermissionPerVerifyTypes: WalletPermissionPerVerifyType[];
}
