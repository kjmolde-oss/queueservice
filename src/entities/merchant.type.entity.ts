import { Column, Entity, Index, OneToMany } from "typeorm";
import { BusinessRulePerMerchantType } from "./business.rule.per.merchant.type.entity";
import { Merchant } from "./merchant.entity";

@Index("PK_merchant_type", ["merchantTypeId"], { unique: true })
@Entity("MerchantType", { schema: "dbo", database: "TraxionPayCoreDB" })
export class MerchantType {
  @Column("int", { primary: true, name: "MerchantTypeID" })
  merchantTypeId: number;

  @Column("varchar", { name: "Name", nullable: true, length: 50 })
  name: string | null;

  @OneToMany(
    () => BusinessRulePerMerchantType,
    (businessRulePerMerchantType) => businessRulePerMerchantType.merchantType
  )
  businessRulePerMerchantTypes: BusinessRulePerMerchantType[];

  @OneToMany(() => Merchant, (merchant) => merchant.merchantType)
  merchants: Merchant[];
}
