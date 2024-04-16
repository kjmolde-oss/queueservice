import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("BusinessRulePerMerchantType_pkey", ["id"], { unique: true })
@Entity("BusinessRulePerMerchantType", { schema: "public" })
export class BusinessRulePerMerchantType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "MerchantTypeID", nullable: true })
  merchantTypeId: string | null;

  @Column("bigint", { name: "BusinessRuleID", nullable: true })
  businessRuleId: string | null;

  @Column("integer", { name: "Value", nullable: true })
  value: number | null;
}
