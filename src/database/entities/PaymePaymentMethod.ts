import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PaymePaymentMethod_pkey", ["id"], { unique: true })
@Entity("PaymePaymentMethod", { schema: "public" })
export class PaymePaymentMethod {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: string | null;

  @Column("bigint", { name: "PaymePaymentCategoryID", nullable: true })
  paymePaymentCategoryId: string | null;

  @Column("integer", { name: "Status", nullable: true })
  status: number | null;
}
