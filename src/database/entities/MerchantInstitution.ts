import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("MerchantInstitution_pkey", ["id"], { unique: true })
@Entity("MerchantInstitution", { schema: "public" })
export class MerchantInstitution {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: string | null;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: string | null;

  @Column("integer", { name: "CashFlow", nullable: true })
  cashFlow: number | null;
}
