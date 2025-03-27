import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Merchant } from "./merchant.entity";
import { BulkDisbursementItems } from "./bulk.disbursement.item.entity";

@Index("PK_BulkDisbursement", ["id"], { unique: true })
@Entity("BulkDisbursement", { schema: "dbo" })
export class BulkDisbursement {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: number | null;

  @Column("bigint", { name: "ApplicationID", nullable: true })
  applicationId: number | null;

  @Column("varchar", { name: "AccountNumber", nullable: true, length: 150 })
  accountNumber: string | null;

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

  @OneToMany(
      () => BulkDisbursementItems,
      (bulkDisbursementItems) => bulkDisbursementItems.bulkDisbursement
    )
  bulkDisbursementItems: BulkDisbursementItems[];
}
