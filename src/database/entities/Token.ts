import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("Token_pkey", ["id"], { unique: true })
@Entity("Token", { schema: "public" })
export class Token {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "ApplicationID", nullable: true })
  applicationId: string | null;

  @Column("bigint", { name: "UserID", nullable: true })
  userId: string | null;

  @Column("character varying", {
    name: "RefreshToken",
    nullable: true,
    length: 255,
  })
  refreshToken: string | null;

  @Column("character varying", {
    name: "AccessToken",
    nullable: true,
    length: 255,
  })
  accessToken: string | null;

  @Column("time without time zone", {
    name: "DateTimeRecorded",
    nullable: true,
  })
  dateTimeRecorded: string | null;

  @Column("boolean", { name: "IsSingleUse", nullable: true })
  isSingleUse: boolean | null;

  @Column("bigint", { name: "TokenID", nullable: true })
  tokenId: string | null;
}
