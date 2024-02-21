import { Column, Entity, Index, JoinColumn, ManyToOne } from "typeorm";
import { MerchantType } from "./merchant.type.entity";
import { BusinessRule } from "./business.rule.entity";

@Index("PK_dbo.BusinessRulePerMerchantType", ["id"], { unique: true })
@Entity("BusinessRulePerMerchantType", { schema: "dbo", database: "TraxionPayCoreDB" })
export class BusinessRulePerMerchantType {
  @Column("int", { primary: true, name: "ID" })
  id: number;

  @Column("int", { name: "Value", nullable: true })
  value: number | null;

  @ManyToOne(
    () => MerchantType,
    (merchantType) => merchantType.businessRulePerMerchantTypes
  )
  @JoinColumn([
    { name: "MerchantTypeID", referencedColumnName: "merchantTypeId" },
  ])
  merchantType: MerchantType;

  @ManyToOne(
    () => BusinessRule,
    (businessRule) => businessRule.businessRulePerMerchantTypes
  )
  @JoinColumn([
    { name: "BusinessRuleID", referencedColumnName: "businessRuleId" },
  ])
  businessRule: BusinessRule;
}
