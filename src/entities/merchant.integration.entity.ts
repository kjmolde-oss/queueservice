import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Merchant } from "./merchant.entity";

@Index("PK_MerchantIntegration", ["merchantIntegrationId"], { unique: true })
@Entity("MerchantIntegration", { schema: "dbo", database: "TraxionPayCoreDB" })
export class MerchantIntegration {
  @PrimaryGeneratedColumn({ type: "int", name: "MerchantIntegrationID" })
  merchantIntegrationId: number;

  @Column("varchar", { name: "Name", nullable: true, length: 128 })
  name: string | null;

  @Column("varchar", {
    name: "MerchantIntegrationCode",
    nullable: true,
    length: 128,
  })
  merchantIntegrationCode: string | null;

  @OneToMany(() => Merchant, (merchant) => merchant.merchantIntegration)
  merchants: Merchant[];
}
