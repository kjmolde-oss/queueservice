import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { BusinessRulePerMerchantType } from "./business.rule.per.merchant.type.entity";
import { MerchantBusinessRule } from "./merchant.business.rule.entity";

@Index("PK_BusinessRule", ["id"], { unique: true })
@Entity("BusinessRule", { schema: "dbo" })
export class BusinessRule {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @Column("varchar", { name: "Value", nullable: true, length: 255 })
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
