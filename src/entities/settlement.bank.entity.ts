import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Merchant } from "./merchant.entity";

@Index("PK_SettlementBank", ["settlementBankId"], { unique: true })
@Entity("SettlementBank", { schema: "dbo", database: "TraxionPayCoreDB" })
export class SettlementBank {
  @PrimaryGeneratedColumn({ type: "int", name: "SettlementBankID" })
  settlementBankId: number;

  @Column("varchar", {
    name: "SettlementBankName",
    nullable: true,
    length: 200,
  })
  settlementBankName: string | null;

  @Column("int", { name: "InstitutionID", nullable: true })
  institutionId: number | null;

  @ManyToOne(() => Merchant, (merchant) => merchant.settlementBanks)
  @JoinColumn([{ name: "MerchantID", referencedColumnName: "merchantId" }])
  merchant: Merchant;
}
