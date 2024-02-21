import {
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { BusinessType } from "./business.type.entity";
import { MerchantRequirement } from "./merchant.requirement";

@Index("PK_business_requirement_per_business_type", ["id"], { unique: true })
@Entity("MerchantRequirementPerBusinessType", { schema: "dbo", database: "TraxionPayCoreDB" })
export class MerchantRequirementPerBusinessType {
  @PrimaryGeneratedColumn({ type: "int", name: "Id" })
  id: number;

  @ManyToOne(
    () => BusinessType,
    (businessType) => businessType.merchantRequirementPerBusinessTypes
  )
  @JoinColumn([
    { name: "BusinessTypeID", referencedColumnName: "businessTypeId" },
  ])
  businessType: BusinessType;

  /*
  @ManyToOne(
    () => MerchantRequirement,
    (merchantRequirement) =>
      merchantRequirement.merchantRequirementPerBusinessTypes
  )
  @JoinColumn([
    { name: "RequirementID", referencedColumnName: "requirementId" },
  ])
  requirement: MerchantRequirement;
  */
}
