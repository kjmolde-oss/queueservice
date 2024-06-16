import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { BusinessType } from "./business.type.entity";
import { MerchantRequirement } from "./merchant.requirement.entity";

@Index("PK_MerchantRequirementPerBusinessType", ["id"], { unique: true })
@Entity("MerchantRequirementPerBusinessType", { schema: "dbo" })
export class MerchantRequirementPerBusinessType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @ManyToOne(
    () => BusinessType,
    (businessType) => businessType.merchantRequirementPerBusinessTypes
  )
  @JoinColumn([{ name: "BusinessTypeID", referencedColumnName: "id" }])
  businessType: BusinessType;

  @Column("bigint", { name: "BusinessTypeID", nullable: true })
  businessTypeId: number | null;

  @ManyToOne(
    () => MerchantRequirement,
    (merchantRequirement) =>
      merchantRequirement.merchantRequirementPerBusinessTypes
  )
  @JoinColumn([{ name: "MerchantRequirementID", referencedColumnName: "id" }])
  merchantRequirement: MerchantRequirement;

  @Column("bigint", { name: "MerchantRequirementID", nullable: true })
  merchantRequirementId: number | null;
}
