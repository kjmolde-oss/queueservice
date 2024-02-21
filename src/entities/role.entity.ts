import { Column, Entity, Index, OneToMany } from "typeorm";
import { User } from "./user.entity";

@Index("PK_role", ["roleId"], { unique: true })
@Entity("Role", { schema: "dbo", database: "TraxionPayCoreDB" })
export class Role {
  @Column("int", { primary: true, name: "RoleID" })
  roleId: number;

  @Column("varchar", { name: "Name", nullable: true, length: 50 })
  name: string | null;

  @Column("varchar", { name: "FriendlyName", nullable: true, length: 50 })
  friendlyName: string | null;

  @Column("varchar", { name: "Description", nullable: true, length: 50 })
  description: string | null;

  @OneToMany(() => User, (user) => user.role)
  users: User[];
}
