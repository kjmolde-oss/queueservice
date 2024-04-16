import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("CustomReport_pkey", ["id"], { unique: true })
@Entity("CustomReport", { schema: "public" })
export class CustomReport {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: string | null;

  @Column("character varying", {
    name: "CustomReportColumn",
    nullable: true,
    length: 255,
  })
  customReportColumn: string | null;

  @Column("integer", { name: "ColumnType", nullable: true })
  columnType: number | null;

  @Column("character varying", { name: "Name", nullable: true, length: 255 })
  name: string | null;
}
