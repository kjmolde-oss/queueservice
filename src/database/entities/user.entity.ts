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
import { Merchant } from "./merchant.entity";

@Index("PK_User", ["id"], { unique: true })
@Entity("User", { schema: "dbo" })
export class User {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "UserCode", nullable: true, length: 150 })
  userCode: string | null;

  @Column("varchar", { name: "PinCode", nullable: true, length: 150 })
  pinCode: string | null;

  @Column("varchar", { name: "Password", nullable: true, length: 150 })
  password: string | null;

  @Column("varchar", { name: "IsActive", nullable: true, length: 150 })
  isActive: string | null;

  @Column("bit", { name: "IsLocked", nullable: true })
  isLocked: boolean | null;

  @Column("datetime", { name: "LastPasswordChanged", nullable: true })
  lastPasswordChanged: Date | null;

  @Column("datetime", { name: "DateTimeCreated", nullable: true })
  dateTimeCreated: Date | null;

  @Column("varchar", { name: "Remarks", nullable: true, length: 255 })
  remarks: string | null;

  @Column("int", { name: "VersionNumber", nullable: true })
  versionNumber: number | null;

  @OneToMany(() => Merchant, (merchant) => merchant.user)
  merchants: Merchant[];

  @OneToMany(() => Token, (token) => token.user)
  tokens: Token[];

  @ManyToOne(() => Person, (person) => person.users)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "id" }])
  person: Person;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: number | null;

  @ManyToOne(() => Role, (role) => role.users)
  @JoinColumn([{ name: "RoleID", referencedColumnName: "id" }])
  role: Role;

  @Column("bigint", { name: "RoleID", nullable: true })
  roleId: number | null;

  @OneToMany(() => UserConfig, (userConfig) => userConfig.user)
  userConfigs: UserConfig[];
}
