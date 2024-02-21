import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Menu } from "./menu.entity";
import { Role } from "./role.entity";

@Index("ix_MenuPermission_IsActive", ["isActive"], {})
@Index("PK_MenuPermission", ["id"], { unique: true })
@Entity("MenuPermission", { schema: "dbo", database: "TraxionPersonDB" })
export class MenuPermission {
  @PrimaryGeneratedColumn({ type: "int", name: "ID" })
  id: number;

  @Column("int", { name: "Permission", nullable: true, default: () => "(0)" })
  permission: number | null;

  @Column("int", { name: "IsActive", nullable: true, default: () => "(0)" })
  isActive: number | null;

  @ManyToOne(() => Menu, (menu) => menu.menuPermissions)
  @JoinColumn([{ name: "MenuID", referencedColumnName: "menuId" }])
  menu: Menu;

  @ManyToOne(() => Role, (role) => role.menuPermissions)
  @JoinColumn([{ name: "RoleID", referencedColumnName: "roleId" }])
  role: Role;
}
