import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { User } from "./user.entity";

@Index("PK_UserConfig", ["userConfigId"], { unique: true })
@Entity("UserConfig", { schema: "dbo", database: "TraxionPersonDB" })
export class UserConfig {
  @PrimaryGeneratedColumn({ type: "int", name: "UserConfigID" })
  userConfigId: number;

  @Column("varchar", { name: "Key", nullable: true, length: 255 })
  key: string | null;

  @Column("varchar", { name: "Value", nullable: true, length: 255 })
  value: string | null;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @Column("int", { name: "Status", nullable: true })
  status: number | null;

  @ManyToOne(() => User, (user) => user.userConfigs)
  @JoinColumn([{ name: "UserID", referencedColumnName: "userId" }])
  user: User;
}
