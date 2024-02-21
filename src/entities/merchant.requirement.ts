import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { MerchantRequirementPerBusinessType } from "./merchant.requirement.per.business.type.entity";
import { MerchantSubmittedRequirement } from "./merchant.submitted.requirement.entity";

@Index("PK_business_requirements", ["requirementId"], { unique: true })
@Entity("MerchantRequirement", { schema: "dbo", database: "TraxionPayCoreDB" })
export class MerchantRequirement {
  @PrimaryGeneratedColumn({ type: "int", name: "RequirementID" })
  requirementId: number;

  @Column("text", { name: "Description", nullable: true })
  description: string | null;

  /*
  @OneToMany(
    () => MerchantRequirementPerBusinessType,
    (merchantRequirementPerBusinessType) =>
      merchantRequirementPerBusinessType.requirement
  )
  merchantRequirementPerBusinessTypes: MerchantRequirementPerBusinessType[];

  /*
  @OneToMany(
    () => MerchantSubmittedRequirement,
    (merchantSubmittedRequirement) => merchantSubmittedRequirement.requirement
  )
  merchantSubmittedRequirements: MerchantSubmittedRequirement[];
  */
}
