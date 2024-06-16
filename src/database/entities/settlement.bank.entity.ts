import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Institution } from "./institution.entity";
import { Merchant } from "./merchant.entity";

@Index("PK_SettlementBank", ["id"], { unique: true })
@Entity("SettlementBank", { schema: "dbo" })
export class SettlementBank {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", {
    name: "SettlementBankName",
    nullable: true,
    length: 255,
  })
  settlementBankName: string | null;

  @ManyToOne(() => Institution, (institution) => institution.settlementBanks)
  @JoinColumn([{ name: "InstitutionID", referencedColumnName: "id" }])
  institution: Institution;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: number | null;

  @ManyToOne(() => Merchant, (merchant) => merchant.settlementBanks)
  @JoinColumn([{ name: "MerchantID", referencedColumnName: "id" }])
  merchant: Merchant;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: number | null;
}
