import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Token } from "./token.entity";
import { Person } from "./person.entity";
import { Role } from "./role.entity";
import { UserConfig } from "./user.config.entity";
import { Merchant } from "./merchant.entity";
import { ManualDepositRequests } from "./manual.deposit.requests.entity";
import { DisabledServices } from "./disabled.services.entity";

@Index("PK_User", ["id"], { unique: true })
@Entity("User", { schema: "dbo" })
export class User {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "UserCode", nullable: true, length: 150 })
  userCode: string | null;

  @Column("integer", { name: "UserLevel", nullable: true })
  userLevel: number | null;

  @Column("varchar", { name: "PinCode", nullable: true, length: 150 })
  pinCode: string | null;

  @Column("varchar", { name: "Password", nullable: true, length: 150 })
  password: string | null;

  @Column("bit", { name: "IsActive", nullable: true })
  isActive: boolean | null;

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

  @OneToMany(() => Token, (token) => token.user)
  tokens: Token[];

  @OneToOne(() => Person, (person) => person.user)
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

  @OneToMany(() => DisabledServices, (disabledServices) => disabledServices.disabledBy)
  disabledServices: DisabledServices[];

  @OneToMany(() => ManualDepositRequests, (manualDeposits) => manualDeposits.creditedByUser)
  manualDepositRequests: ManualDepositRequests[];
}
