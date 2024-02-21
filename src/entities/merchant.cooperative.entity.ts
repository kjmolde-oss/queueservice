import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Merchant } from "./merchant.entity";

@Index("PK_MerchantCooperative", ["merchantCooperativeId"], { unique: true })
@Entity("MerchantCooperative", { schema: "dbo", database: "TraxionPayCoreDB" })
export class MerchantCooperative {
  @PrimaryGeneratedColumn({ type: "int", name: "MerchantCooperativeID" })
  merchantCooperativeId: number;

  @Column("varchar", { name: "CooperativeCode", nullable: true, length: 50 })
  cooperativeCode: string | null;

  @Column("tinyint", {
    name: "IsCBSActive",
    nullable: true,
    default: () => "(0)",
  })
  isCbsActive: number | null;

  @ManyToOne(() => Merchant, (merchant) => merchant.merchantCooperatives)
  @JoinColumn([{ name: "MerchantID", referencedColumnName: "merchantId" }])
  merchant: Merchant;
}
