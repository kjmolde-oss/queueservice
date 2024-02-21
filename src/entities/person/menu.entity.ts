import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { MenuPermission } from "./menu.permission.entity";

@Index("PK_Menu", ["menuId"], { unique: true })
@Entity("Menu", { schema: "dbo", database: "TraxionPersonDB" })
export class Menu {
  @PrimaryGeneratedColumn({ type: "int", name: "MenuID" })
  menuId: number;

  @Column("varchar", { name: "MenuName", nullable: true, length: 250 })
  menuName: string | null;

  @Column("varchar", { name: "MenuIcon", nullable: true, length: 250 })
  menuIcon: string | null;

  @Column("varchar", { name: "URL", nullable: true, length: 250 })
  url: string | null;

  @Column("int", { name: "MenuGroup", nullable: true })
  menuGroup: number | null;

  @OneToMany(() => MenuPermission, (menuPermission) => menuPermission.menu)
  menuPermissions: MenuPermission[];
}
