import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Merchant } from "./merchant.entity";

@Index("PK_merchant_bank", ["id"], { unique: true })
@Entity("MerchantInstitution", { schema: "dbo", database: "TraxionPayCoreDB" })
export class MerchantInstitution {
  @PrimaryGeneratedColumn({ type: "int", name: "Id" })
  id: number;

  @Column("int", { name: "InstitutionID", nullable: true })
  institutionId: number | null;

  @Column("int", { name: "CashFlow", nullable: true })
  cashFlow: number | null;

  @ManyToOne(() => Merchant, (merchant) => merchant.merchantInstitutions)
  @JoinColumn([{ name: "MerchantID", referencedColumnName: "merchantId" }])
  merchant: Merchant;
}
