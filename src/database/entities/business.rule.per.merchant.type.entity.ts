import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { MerchantType } from "./merchant.type.entity";
import { BusinessRule } from "./business.rule.entity";

@Index("PK_BusinessRulePerMerchantType", ["id"], { unique: true })
@Entity("BusinessRulePerMerchantType", { schema: "dbo" })
export class BusinessRulePerMerchantType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("int", { name: "Value", nullable: true })
  value: number | null;

  @ManyToOne(
    () => MerchantType,
    (merchantType) => merchantType.businessRulePerMerchantTypes
  )
  @JoinColumn([{ name: "MerchantTypeID", referencedColumnName: "id" }])
  merchantType: MerchantType;

  @Column("bigint", { name: "MerchantTypeID", nullable: true })
  merchantTypeId: number | null;

  @ManyToOne(
    () => BusinessRule,
    (businessRule) => businessRule.businessRulePerMerchantTypes
  )
  @JoinColumn([{ name: "BusinessRuleID", referencedColumnName: "id" }])
  businessRule: BusinessRule;

  @Column("bigint", { name: "BusinessRuleID", nullable: true })
  businessRuleId: number | null;
}
