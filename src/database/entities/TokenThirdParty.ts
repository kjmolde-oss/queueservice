import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("TokenThirdParty_pkey", ["id"], { unique: true })
@Entity("TokenThirdParty", { schema: "public" })
export class TokenThirdParty {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "AggregatorID", nullable: true })
  aggregatorId: string | null;

  @Column("time without time zone", { name: "ExpirationDate", nullable: true })
  expirationDate: string | null;

  @Column("character varying", {
    name: "AccessToken",
    nullable: true,
    length: 255,
  })
  accessToken: string | null;

  @Column("character varying", {
    name: "RefreshToken",
    nullable: true,
    length: 255,
  })
  refreshToken: string | null;
}
