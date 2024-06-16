import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Aggregator } from "./aggregator.entity";

@Index("PK_TokenThirdParty", ["id"], { unique: true })
@Entity("TokenThirdParty", { schema: "dbo" })
export class TokenThirdParty {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("datetime", { name: "ExpirationDate", nullable: true })
  expirationDate: Date | null;

  @Column("varchar", { name: "AccessToken", nullable: true, length: 255 })
  accessToken: string | null;

  @Column("varchar", { name: "RefreshToken", nullable: true, length: 255 })
  refreshToken: string | null;

  @ManyToOne(() => Aggregator, (aggregator) => aggregator.tokenThirdParties)
  @JoinColumn([{ name: "AggregatorID", referencedColumnName: "id" }])
  aggregator: Aggregator;

  @Column("bigint", { name: "AggregatorID", nullable: true })
  aggregatorId: number | null;
}
