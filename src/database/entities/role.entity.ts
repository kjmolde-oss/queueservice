import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { User } from "./user.entity";
import { MenuPermission } from "./menu.permission.entity";

@Index("PK_Role", ["id"], { unique: true })
@Entity("Role", { schema: "dbo" })
export class Role {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @Column("varchar", { name: "FriendlyName", nullable: true, length: 50 })
  friendlyName: string | null;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @OneToMany(() => MenuPermission, (menuPermission) => menuPermission.role)
  menuPermissions: MenuPermission[];

  @OneToMany(() => User, (user) => user.role)
  users: User[];
}
