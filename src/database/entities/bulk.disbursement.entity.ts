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

  @Column("varchar", { name: "FileName", nullable: true, length: 255 })
  fileName: string | null;

  @Column("varchar", { name: "ReportURL", nullable: true, length: 255 })
  reportUrl: string | null;

  @Column("varchar", { name: "Type", nullable: true, length: 50 })
  type: string | null;

  @Column("datetime", { name: "DateTimeUploaded", nullable: true })
  dateTimeUploaded: Date | null;

  @Column("datetime", { name: "DateTimeProcessed", nullable: true })
  dateTimeProcessed: Date | null;

  @Column("int", { name: "Status", nullable: true })
  status: number | null;

  @Column("bigint", { name: "ToTalAmount", nullable: true })
  totalAmount: number | null;

  @Column("bigint", { name: "TotalCount", nullable: true })
  totalCount: number | null;

  @Column("bigint", { name: "TotalFee", nullable: true })
  totalFee: number | null;

  @Column("varchar", { name: "DisbursementReferenceNumber", nullable: true })
  disbursementReferenceNumber: number | null;

  @Column("text", { name: "Remarks", nullable: true })
  remarks: string | null;

  @OneToMany(
    () => BulkDisbursementItems,
    (bulkDisbursementItems) => bulkDisbursementItems.bulkDisbursement
  )
  bulkDisbursementItems: BulkDisbursementItems[];
}
