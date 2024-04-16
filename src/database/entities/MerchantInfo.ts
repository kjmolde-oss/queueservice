import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("MerchantInfo_pkey", ["id"], { unique: true })
@Entity("MerchantInfo", { schema: "public" })
export class MerchantInfo {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: string | null;

  @Column("character varying", {
    name: "MerchantCode",
    nullable: true,
    length: 50,
  })
  merchantCode: string | null;

  @Column("text", { name: "RecordDetails", nullable: true })
  recordDetails: string | null;

  @Column("boolean", { name: "IsToggle", nullable: true })
  isToggle: boolean | null;

  @Column("character varying", {
    name: "EmailTime",
    nullable: true,
    length: 10,
  })
  emailTime: string | null;

  @Column("boolean", { name: "IsActive", nullable: true })
  isActive: boolean | null;

  @Column("time without time zone", {
    name: "DATETIMERecorded",
    nullable: true,
  })
  datetimeRecorded: string | null;
}
