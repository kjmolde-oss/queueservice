import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Merchant } from "./merchant.entity";
import { MerchantRequirement } from "./merchant.requirement";

@Index("PK_business_submitted_requirement", ["id"], { unique: true })
@Entity("MerchantSubmittedRequirement", { schema: "dbo", database: "TraxionPayCoreDB" })
export class MerchantSubmittedRequirement {
  @PrimaryGeneratedColumn({ type: "int", name: "Id" })
  id: number;

  @Column("text", { name: "Remarks", nullable: true })
  remarks: string | null;

  @Column("varchar", { name: "URL", nullable: true, length: 255 })
  url: string | null;

  @Column("int", { name: "Status", nullable: true, default: () => "(0)" })
  status: number | null;

  @Column("varchar", { name: "FileName", nullable: true, length: 255 })
  fileName: string | null;

  @Column("varchar", { name: "MimeType", nullable: true, length: 100 })
  mimeType: string | null;

  @ManyToOne(
    () => Merchant,
    (merchant) => merchant.merchantSubmittedRequirements
  )
  @JoinColumn([{ name: "MerchantID", referencedColumnName: "merchantId" }])
  merchant: Merchant;

  /*
  @ManyToOne(
    () => MerchantRequirement,
    (merchantRequirement) => merchantRequirement.merchantSubmittedRequirements
  )
  @JoinColumn([
    { name: "RequirementID", referencedColumnName: "requirementId" },
  ])
  requirement: MerchantRequirement;
  */
}
