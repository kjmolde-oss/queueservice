import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Merchant } from "./merchant.entity";
import { BusinessRule } from "./business.rule.entity";

@Index("PK_merchanrt_business_rule", ["id"], { unique: true })
@Entity("MerchantBusinessRule", { schema: "dbo", database: "TraxionPayCoreDB" })
export class MerchantBusinessRule {
  @PrimaryGeneratedColumn({ type: "int", name: "ID" })
  id: number;

  @Column("varchar", { name: "Name", nullable: true, length: 50 })
  name: string | null;

  @Column("varchar", { name: "Description", nullable: true, length: 100 })
  description: string | null;

  @Column("int", { name: "Value", nullable: true })
  value: number | null;

  @Column("int", { name: "NumberOfTimesModified", nullable: true })
  numberOfTimesModified: number | null;

  @ManyToOne(() => Merchant, (merchant) => merchant.merchantBusinessRules)
  @JoinColumn([{ name: "MerchantID", referencedColumnName: "merchantId" }])
  merchant: Merchant;

  @ManyToOne(
    () => BusinessRule,
    (businessRule) => businessRule.merchantBusinessRules
  )
  @JoinColumn([
    { name: "BusinessRuleID", referencedColumnName: "businessRuleId" },
  ])
  businessRule: BusinessRule;
}
