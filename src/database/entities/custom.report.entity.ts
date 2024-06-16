import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Merchant } from "./merchant.entity";

@Index("PK_CustomReport", ["id"], { unique: true })
@Entity("CustomReport", { schema: "dbo" })
export class CustomReport {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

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
  @JoinColumn([{ name: "MerchantID", referencedColumnName: "id" }])
  merchant: Merchant;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: number | null;
}
