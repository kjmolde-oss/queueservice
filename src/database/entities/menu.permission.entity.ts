import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Role } from "./role.entity";
import { Menu } from "./menu.entity";

@Index("PK_MenuPermission", ["id"], { unique: true })
@Entity("MenuPermission", { schema: "dbo" })
export class MenuPermission {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("int", { name: "Permission", nullable: true })
  permission: number | null;

  @Column("bit", { name: "IsActive", nullable: true })
  isActive: boolean | null;

  @ManyToOne(() => Menu, (menu) => menu.menuPermissions)
  @JoinColumn([{ name: "MenuID", referencedColumnName: "id" }])
  menu: Menu;

  @Column("bigint", { name: "MenuID", nullable: true })
  menuId: number | null;

  @ManyToOne(() => Role, (role) => role.menuPermissions)
  @JoinColumn([{ name: "RoleID", referencedColumnName: "id" }])
  role: Role;

  @Column("bigint", { name: "RoleID", nullable: true })
  roleId: number | null;
}
