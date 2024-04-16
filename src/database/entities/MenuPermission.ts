import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("MenuPermission_pkey", ["id"], { unique: true })
@Entity("MenuPermission", { schema: "public" })
export class MenuPermission {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "MenuID", nullable: true })
  menuId: string | null;

  @Column("bigint", { name: "RoleID", nullable: true })
  roleId: string | null;

  @Column("integer", { name: "Permission", nullable: true })
  permission: number | null;

  @Column("boolean", { name: "IsActive", nullable: true })
  isActive: boolean | null;
}
