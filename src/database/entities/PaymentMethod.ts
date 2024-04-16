import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PaymentMethod_pkey", ["id"], { unique: true })
@Entity("PaymentMethod", { schema: "public" })
export class PaymentMethod {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "PaymentCateryID", nullable: true })
  paymentCateryId: string | null;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: string | null;

  @Column("boolean", { name: "IsActive", nullable: true })
  isActive: boolean | null;
}
