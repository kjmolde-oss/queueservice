import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { BusinessRule } from "./business.rule.entity";
import { Merchant } from "./merchant.entity";

@Index("PK_MerchantBusinessRule", ["id"], { unique: true })
@Entity("MerchantBusinessRule", { schema: "dbo" })
export class MerchantBusinessRule {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @Column("int", { name: "Value", nullable: true })
  value: number | null;

  @Column("int", { name: "NumberOfTimesModified", nullable: true })
  numberOfTimesModified: number | null;

  @ManyToOne(
    () => BusinessRule,
    (businessRule) => businessRule.merchantBusinessRules
  )
  @JoinColumn([{ name: "BusinessRuleID", referencedColumnName: "id" }])
  businessRule: BusinessRule;

  @Column("bigint", { name: "BusinessRuleID", nullable: true })
  businessRuleId: number | null;

  @ManyToOne(() => Merchant, (merchant) => merchant.merchantBusinessRules)
  @JoinColumn([{ name: "MerchantID", referencedColumnName: "id" }])
  merchant: Merchant;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: number | null;
}
