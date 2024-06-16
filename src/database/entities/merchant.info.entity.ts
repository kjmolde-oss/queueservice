import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Merchant } from "./merchant.entity";

@Index("PK_MerchantInfo", ["id"], { unique: true })
@Entity("MerchantInfo", { schema: "dbo" })
export class MerchantInfo {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "MerchantCode", nullable: true, length: 150 })
  merchantCode: string | null;

  @Column("text", { name: "RecordDetails", nullable: true })
  recordDetails: string | null;

  @Column("bit", { name: "IsToggle", nullable: true })
  isToggle: boolean | null;

  @Column("varchar", { name: "EmailTime", nullable: true, length: 150 })
  emailTime: string | null;

  @Column("bit", { name: "IsActive", nullable: true })
  isActive: boolean | null;

  @Column("datetime", { name: "DateTimeRecorded", nullable: true })
  dateTimeRecorded: Date | null;

  @ManyToOne(() => Merchant, (merchant) => merchant.merchantInfos)
  @JoinColumn([{ name: "MerchantID", referencedColumnName: "id" }])
  merchant: Merchant;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: number | null;
}
