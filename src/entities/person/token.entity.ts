import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { User } from "./user.entity";

@Index("IX_token_TokenID", ["applicationId", "tokenId"], {})
@Index("PK_token", ["id"], { unique: true })
@Index("Token_ApplicationID_UserID", ["applicationId", "userId"], {})
@Entity("Token", { schema: "dbo", database: "TraxionPersonDB" })
export class Token {
  @PrimaryGeneratedColumn({ type: "bigint", name: "Id" })
  id: string;

  @Column("int", { name: "ApplicationID", nullable: true })
  applicationId: number | null;

  @Column("bigint", { name: "UserID", nullable: true })
  userId: string | null;

  @Column("varchar", { name: "RefreshToken", nullable: true, length: 255 })
  refreshToken: string | null;

  @Column("varchar", { name: "AccessToken", nullable: true, length: 255 })
  accessToken: string | null;

  @Column("datetime", { name: "DateTimeRecorded", nullable: true })
  dateTimeRecorded: Date | null;

  @Column("int", { name: "IsSingleUse", nullable: true })
  isSingleUse: number | null;

  @Column("bigint", { name: "TokenID", nullable: true })
  tokenId: string | null;

  @ManyToOne(() => User, (user) => user.tokens)
  @JoinColumn([{ name: "UserID", referencedColumnName: "userId" }])
  user: User;
}
