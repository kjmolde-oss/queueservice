import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { MenuPermission } from "./menu.permission.entity";
import { User } from "./user.entity";

@Index("PK_role", ["roleId"], { unique: true })
@Entity("Role", { schema: "dbo", database: "TraxionPersonDB" })
export class Role {
  @PrimaryGeneratedColumn({ type: "int", name: "RoleID" })
  roleId: number;

  @Column("varchar", { name: "Name", nullable: true, length: 50 })
  name: string | null;

  @Column("varchar", { name: "FriendlyName", nullable: true, length: 50 })
  friendlyName: string | null;

  @Column("varchar", { name: "Description", nullable: true, length: 50 })
  description: string | null;

  @OneToMany(() => MenuPermission, (menuPermission) => menuPermission.role)
  menuPermissions: MenuPermission[];

  @OneToMany(() => User, (user) => user.role)
  users: User[];
}
