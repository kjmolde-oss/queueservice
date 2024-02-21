import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Token } from "./token.entity";
import { Person } from "./person.entity";
import { Role } from "./role.entity";
import { UserConfig } from "./user.config.entity";

@Index("IX_user", ["userCode"], { unique: true })
@Index("ix_User_RoleId", ["personId", "isActive", "roleId"], {})
@Index("ix_userPersonID", ["personId"], {})
@Index("PK_user", ["userId"], { unique: true })
@Entity("User", { schema: "dbo", database: "TraxionPersonDB" })
export class User {
  @PrimaryGeneratedColumn({ type: "bigint", name: "UserId" })
  userId: string;

  @Column("varchar", {
    name: "UserCode",
    nullable: true,
    unique: true,
    length: 128,
  })
  userCode: string | null;

  @Column("varchar", { name: "PinCode", nullable: true, length: 128 })
  pinCode: string | null;

  @Column("varchar", { name: "Password", nullable: true, length: 128 })
  password: string | null;

  @Column("int", { name: "PersonID", nullable: true })
  personId: number | null;

  @Column("int", { name: "RoleId", nullable: true })
  roleId: number | null;

  @Column("tinyint", { name: "IsActive", nullable: true, default: () => "(0)" })
  isActive: number | null;

  @Column("tinyint", { name: "IsLocked", nullable: true, default: () => "(0)" })
  isLocked: number | null;

  @Column("datetime", { name: "DateTimeLastPasswordChanged", nullable: true })
  dateTimeLastPasswordChanged: Date | null;

  @Column("datetime", {
    name: "DateTimeCreated",
    nullable: true,
    default: () => "getdate()",
  })
  dateTimeCreated: Date | null;

  @Column("varchar", { name: "Remarks", nullable: true, length: 255 })
  remarks: string | null;

  @Column("int", {
    name: "VersionNumber",
    nullable: true,
    default: () => "(0)",
  })
  versionNumber: number | null;

  @OneToMany(() => Token, (token) => token.user)
  tokens: Token[];

  @ManyToOne(() => Person, (person) => person.users)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "personId" }])
  person: Person;

  @ManyToOne(() => Role, (role) => role.users)
  @JoinColumn([{ name: "RoleId", referencedColumnName: "roleId" }])
  role: Role;

  @OneToMany(() => UserConfig, (userConfig) => userConfig.user)
  userConfigs: UserConfig[];
}
