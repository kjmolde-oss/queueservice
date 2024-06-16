import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { MerchantRequirementPerBusinessType } from "./merchant.requirement.per.business.type.entity";
import { MerchantSubmittedRequirement } from "./merchant.submitted.requirement.entity";

@Index("PK_MerchantRequirement", ["id"], { unique: true })
@Entity("MerchantRequirement", { schema: "dbo" })
export class MerchantRequirement {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @OneToMany(
    () => MerchantRequirementPerBusinessType,
    (merchantRequirementPerBusinessType) =>
      merchantRequirementPerBusinessType.merchantRequirement
  )
  merchantRequirementPerBusinessTypes: MerchantRequirementPerBusinessType[];

  @OneToMany(
    () => MerchantSubmittedRequirement,
    (merchantSubmittedRequirement) =>
      merchantSubmittedRequirement.merchantRequirement
  )
  merchantSubmittedRequirements: MerchantSubmittedRequirement[];
}
