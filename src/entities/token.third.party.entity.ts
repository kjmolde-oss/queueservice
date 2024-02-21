import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PK_Table_1", ["id"], { unique: true })
@Entity("TokenThirdParty", { schema: "dbo", database: "TraxionPayCoreDB" })
export class TokenThirdParty {
  @PrimaryGeneratedColumn({ type: "int", name: "ID" })
  id: number;

  @Column("int", { name: "AggregatorID", nullable: true })
  aggregatorId: number | null;

  @Column("datetime", { name: "ExpirationDate", nullable: true })
  expirationDate: Date | null;

  @Column("varchar", { name: "AccessToken", nullable: true, length: 1000 })
  accessToken: string | null;

  @Column("varchar", { name: "RefreshToken", nullable: true, length: 1000 })
  refreshToken: string | null;
}
