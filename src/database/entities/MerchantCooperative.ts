import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("MerchantCooperative_pkey", ["id"], { unique: true })
@Entity("MerchantCooperative", { schema: "public" })
export class MerchantCooperative {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: string | null;

  @Column("character varying", {
    name: "CooperativeCode",
    nullable: true,
    length: 50,
  })
  cooperativeCode: string | null;

  @Column("boolean", { name: "IsCBSActive", nullable: true })
  isCbsActive: boolean | null;
}
