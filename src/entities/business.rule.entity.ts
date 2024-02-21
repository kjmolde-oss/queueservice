import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { BusinessRulePerMerchantType } from "./business.rule.per.merchant.type.entity";
import { MerchantBusinessRule } from "./merchant.business.rule.entity";

@Index("IX_business_rule", ["businessRuleId"], { unique: true })
@Index("PK_BusinessRule", ["businessRuleId"], { unique: true })
@Entity("BusinessRule", { schema: "dbo", database: "TraxionPayCoreDB" })
export class BusinessRule {
  @PrimaryGeneratedColumn({ type: "int", name: "BusinessRuleID" })
  businessRuleId: number;

  @Column("varchar", { name: "Name", nullable: true, length: 200 })
  name: string | null;

  @Column("varchar", { name: "Description", nullable: true, length: 200 })
  description: string | null;

  @Column("varchar", { name: "Value", nullable: true, length: 200 })
  value: string | null;

  @OneToMany(
    () => BusinessRulePerMerchantType,
    (businessRulePerMerchantType) => businessRulePerMerchantType.businessRule
  )
  businessRulePerMerchantTypes: BusinessRulePerMerchantType[];

  @OneToMany(
    () => MerchantBusinessRule,
    (merchantBusinessRule) => merchantBusinessRule.businessRule
  )
  merchantBusinessRules: MerchantBusinessRule[];
}
