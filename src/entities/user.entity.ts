import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Role } from "./role.entity";
import { Person } from "./person.entity";

@Index("IX_user", ["userCode"], { unique: true })
@Index("PK_user", ["id"], { unique: true })
@Entity("User", { schema: "dbo", database: "TraxionPayCoreDB" })
export class User {
  @PrimaryGeneratedColumn({ type: "bigint", name: "Id" })
  id: string;

  @Column("int", { name: "UserID", nullable: true })
  userId: number | null;

  @Column("varchar", {
    name: "UserCode",
    nullable: true,
    unique: true,
    length: 128,
  })
  userCode: string | null;

  @ManyToOne(() => Role, (role) => role.users)
  @JoinColumn([{ name: "RoleId", referencedColumnName: "roleId" }])
  role: Role;

  @ManyToOne(() => Person, (person) => person.users)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "personId" }])
  person: Person;
}
