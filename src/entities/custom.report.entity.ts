import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Merchant } from "./merchant.entity";

@Index("PK_CustomReport", ["customReportId"], { unique: true })
@Entity("CustomReport", { schema: "dbo", database: "TraxionPayCoreDB" })
export class CustomReport {
  @PrimaryGeneratedColumn({ type: "int", name: "CustomReportID" })
  customReportId: number;

  @Column("varchar", {
    name: "CustomReportColumn",
    nullable: true,
    length: 255,
  })
  customReportColumn: string | null;

  @Column("int", { name: "ColumnType", nullable: true })
  columnType: number | null;

  @Column("varchar", { name: "Name", nullable: true, length: 255 })
  name: string | null;

  @ManyToOne(() => Merchant, (merchant) => merchant.customReports)
  @JoinColumn([{ name: "MerchantID", referencedColumnName: "merchantId" }])
  merchant: Merchant;
}
