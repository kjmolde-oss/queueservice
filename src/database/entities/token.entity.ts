import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { User } from "./user.entity";
import { Application } from "./application.entity";

@Index("PK_Token", ["id"], { unique: true })
@Entity("Token", { schema: "dbo" })
export class Token {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "RefreshToken", nullable: true, length: 255 })
  refreshToken: string | null;

  @Column("varchar", { name: "AccessToken", nullable: true, length: 255 })
  accessToken: string | null;

  @Column("datetime", { name: "DateTimeRecorded", nullable: true })
  dateTimeRecorded: Date | null;

  @Column("bit", { name: "IsSingleUse", nullable: true })
  isSingleUse: boolean | null;

  @Column("bigint", { name: "TokenID", nullable: true })
  tokenId: string | null;

  @ManyToOne(() => Application, (application) => application.tokens)
  @JoinColumn([{ name: "ApplicationID", referencedColumnName: "id" }])
  application: Application;

  @Column("bigint", { name: "ApplicationID", nullable: true })
  applicationId: number | null;

  @ManyToOne(() => User, (user) => user.tokens)
  @JoinColumn([{ name: "UserID", referencedColumnName: "id" }])
  user: User;

  @Column("bigint", { name: "UserID", nullable: true })
  userId: number | null;
}
