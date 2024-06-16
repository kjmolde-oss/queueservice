import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { MenuPermission } from "./menu.permission.entity";

@Index("PK_Menu", ["id"], { unique: true })
@Entity("Menu", { schema: "dbo" })
export class Menu {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "MenuName", nullable: true, length: 255 })
  menuName: string | null;

  @Column("varchar", { name: "MenuIcon", nullable: true, length: 255 })
  menuIcon: string | null;

  @Column("varchar", { name: "URL", nullable: true, length: 255 })
  url: string | null;

  @Column("int", { name: "MenuGroup", nullable: true })
  menuGroup: number | null;

  @OneToMany(() => MenuPermission, (menuPermission) => menuPermission.menu)
  menuPermissions: MenuPermission[];
}
