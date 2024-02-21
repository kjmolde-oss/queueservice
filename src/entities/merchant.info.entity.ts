import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("MerchantInfo", { schema: "dbo", database: "TraxionPayCoreDB" })
export class MerchantInfo {
  @PrimaryGeneratedColumn({ type: "int", name: "MerchantInfoID" })
  merchantInfoId: number;

  @Column("int", { name: "MerchantID", nullable: true })
  merchantId: number | null;

  @Column("varchar", { name: "MerchantCode", nullable: true, length: 50 })
  merchantCode: string | null;

  @Column("nvarchar", { name: "RecordDetails", nullable: true })
  recordDetails: string | null;

  @Column("int", { name: "IsToggle", nullable: true })
  isToggle: number | null;

  @Column("time", { name: "EmailTime", nullable: true })
  emailTime: Date | null;

  @Column("int", { name: "IsActive", nullable: true })
  isActive: number | null;

  @Column("datetime", { name: "DateTimeRecorded", nullable: true })
  dateTimeRecorded: Date | null;
}
