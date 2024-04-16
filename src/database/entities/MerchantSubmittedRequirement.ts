import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("MerchantSubmittedRequirement_pkey", ["id"], { unique: true })
@Entity("MerchantSubmittedRequirement", { schema: "public" })
export class MerchantSubmittedRequirement {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: string | null;

  @Column("bigint", { name: "RequirementID", nullable: true })
  requirementId: string | null;

  @Column("character varying", { name: "Remarks", nullable: true, length: 255 })
  remarks: string | null;

  @Column("character varying", { name: "URL", nullable: true, length: 255 })
  url: string | null;

  @Column("integer", { name: "Status", nullable: true })
  status: number | null;

  @Column("character varying", {
    name: "FileName",
    nullable: true,
    length: 255,
  })
  fileName: string | null;

  @Column("character varying", {
    name: "MimeType",
    nullable: true,
    length: 100,
  })
  mimeType: string | null;
}
