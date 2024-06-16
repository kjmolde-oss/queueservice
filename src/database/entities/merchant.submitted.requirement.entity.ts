import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Merchant } from "./merchant.entity";
import { MerchantRequirement } from "./merchant.requirement.entity";

@Index("PK_MerchantSubmittedRequirement", ["id"], { unique: true })
@Entity("MerchantSubmittedRequirement", { schema: "dbo" })
export class MerchantSubmittedRequirement {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Remarks", nullable: true, length: 255 })
  remarks: string | null;

  @Column("varchar", { name: "URL", nullable: true, length: 255 })
  url: string | null;

  @Column("int", { name: "Status", nullable: true })
  status: number | null;

  @Column("varchar", { name: "FileName", nullable: true, length: 255 })
  fileName: string | null;

  @Column("varchar", { name: "MimeType", nullable: true, length: 150 })
  mimeType: string | null;

  @ManyToOne(
    () => Merchant,
    (merchant) => merchant.merchantSubmittedRequirements
  )
  @JoinColumn([{ name: "MerchantID", referencedColumnName: "id" }])
  merchant: Merchant;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: number | null;

  @ManyToOne(
    () => MerchantRequirement,
    (merchantRequirement) => merchantRequirement.merchantSubmittedRequirements
  )
  @JoinColumn([{ name: "MerchantRequirementID", referencedColumnName: "id" }])
  merchantRequirement: MerchantRequirement;

  @Column("bigint", { name: "MerchantRequirementID", nullable: true })
  merchantRequirementId: number | null;
}
