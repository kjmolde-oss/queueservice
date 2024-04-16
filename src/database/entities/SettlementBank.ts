import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("SettlementBank_pkey", ["id"], { unique: true })
@Entity("SettlementBank", { schema: "public" })
export class SettlementBank {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "SettlementBankName",
    nullable: true,
    length: 200,
  })
  settlementBankName: string | null;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: string | null;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: string | null;
}
