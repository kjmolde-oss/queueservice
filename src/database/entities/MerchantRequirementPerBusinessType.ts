import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("MerchantRequirementPerBusinessType_pkey", ["id"], { unique: true })
@Entity("MerchantRequirementPerBusinessType", { schema: "public" })
export class MerchantRequirementPerBusinessType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "BusinessTypeID", nullable: true })
  businessTypeId: string | null;

  @Column("bigint", { name: "RequirementID", nullable: true })
  requirementId: string | null;
}
