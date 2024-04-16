import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("MerchantBusinessRule_pkey", ["id"], { unique: true })
@Entity("MerchantBusinessRule", { schema: "public" })
export class MerchantBusinessRule {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "BusinessRuleID", nullable: true })
  businessRuleId: string | null;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: string | null;

  @Column("character varying", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @Column("character varying", {
    name: "Description",
    nullable: true,
    length: 255,
  })
  description: string | null;

  @Column("integer", { name: "Value", nullable: true })
  value: number | null;

  @Column("integer", { name: "NumberOfTimesModified", nullable: true })
  numberOfTimesModified: number | null;
}
