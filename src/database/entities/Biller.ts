import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("Biller_pkey", ["id"], { unique: true })
@Entity("Biller", { schema: "public" })
export class Biller {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: string | null;

  @Column("bigint", { name: "BillerCateryID", nullable: true })
  billerCateryId: string | null;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: string | null;
}
