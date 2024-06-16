import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { BusinessRulePerMerchantType } from "./business.rule.per.merchant.type.entity";
import { Merchant } from "./merchant.entity";

@Index("PK_MerchantType", ["id"], { unique: true })
@Entity("MerchantType", { schema: "dbo" })
export class MerchantType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Name", nullable: true, length: 255 })
  name: string | null;

  @OneToMany(
    () => BusinessRulePerMerchantType,
    (businessRulePerMerchantType) => businessRulePerMerchantType.merchantType
  )
  businessRulePerMerchantTypes: BusinessRulePerMerchantType[];

  @OneToMany(() => Merchant, (merchant) => merchant.merchantType)
  merchants: Merchant[];
}
