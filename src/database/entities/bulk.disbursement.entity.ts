import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { TransactionCode } from "./transaction.code.entity";
import { Merchant } from "./merchant.entity";
import { MerchantMdrRule } from "./merchant.mdr.rule.entity";

@Index("PK_BulkDisbursement", ["id"], { unique: true })
@Entity("BulkDisbursement", { schema: "dbo" })
export class BulkDisbursement {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: number | null;

  @ManyToOne(() => Merchant, (merchant) => merchant.bulkDisbursements)
  @JoinColumn([{ name: "MerchantID", referencedColumnName: "id" }])
  merchant: Merchant;

  @Column("varchar", { name: "FileURL", nullable: true, length: 255 })
  fileUrl: string | null;

  @Column("varchar", { name: "Type", nullable: true, length: 50 })
  type: string | null;

  @Column("datetime", { name: "DateTimeUploaded", nullable: true })
  dateTimeUploaded: Date | null;

  @Column("datetime", { name: "DateTimeProcessed", nullable: true })
  dateTimeProcessed: Date | null;

  @Column("int", { name: "Status", nullable: true })
  status: number | null;
}
