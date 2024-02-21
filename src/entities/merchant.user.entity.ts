import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Merchant } from "./merchant.entity";

@Index("IX_MerchantUser_MerchantID", ["merchantId"], {})
@Index("IX_MerchantUser_UserID", ["userId"], {})
@Index("PK_MerchantUser", ["id"], { unique: true })
@Entity("MerchantUser", { schema: "dbo", database: "TraxionPayCoreDB" })
export class MerchantUser {
  @PrimaryGeneratedColumn({ type: "int", name: "ID" })
  id: number;

  @Column("int", { name: "MerchantID", nullable: true })
  merchantId: number | null;

  @Column("int", { name: "UserID", nullable: true })
  userId: number | null;

  @ManyToOne(() => Merchant, (merchant) => merchant.merchantUsers)
  @JoinColumn([{ name: "MerchantID", referencedColumnName: "merchantId" }])
  merchant: Merchant;
}
