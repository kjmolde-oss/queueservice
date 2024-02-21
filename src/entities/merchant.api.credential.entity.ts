import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Merchant } from "./merchant.entity";

@Index("PK_business_api_credentials", ["id"], { unique: true })
@Entity("MerchantApiCredential", { schema: "dbo", database: "TraxionPayCoreDB" })
export class MerchantApiCredential {
  @PrimaryGeneratedColumn({ type: "int", name: "Id" })
  id: number;

  @Column("varchar", { name: "APIKey", nullable: true, length: 128 })
  apiKey: string | null;

  @Column("int", { name: "Status", nullable: true })
  status: number | null;

  @ManyToOne(() => Merchant, (merchant) => merchant.merchantApiCredentials)
  @JoinColumn([{ name: "MerchantID", referencedColumnName: "merchantId" }])
  merchant: Merchant;
}
