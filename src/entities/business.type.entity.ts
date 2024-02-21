import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Merchant } from "./merchant.entity";
import { MerchantRequirementPerBusinessType } from "./merchant.requirement.per.business.type.entity";

@Index("PK_business_type", ["businessTypeId"], { unique: true })
@Entity("BusinessType", { schema: "dbo", database: "TraxionPayCoreDB" })
export class BusinessType {
  @PrimaryGeneratedColumn({ type: "int", name: "BusinessTypeID" })
  businessTypeId: number;

  @Column("text", { name: "Name", nullable: true })
  name: string | null;

  @OneToMany(() => Merchant, (merchant) => merchant.businessType)
  merchants: Merchant[];

  @OneToMany(
    () => MerchantRequirementPerBusinessType,
    (merchantRequirementPerBusinessType) =>
      merchantRequirementPerBusinessType.businessType
  )
  merchantRequirementPerBusinessTypes: MerchantRequirementPerBusinessType[];
}
