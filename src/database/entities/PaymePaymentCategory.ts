import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PaymePaymentCategory_pkey", ["id"], { unique: true })
@Entity("PaymePaymentCategory", { schema: "public" })
export class PaymePaymentCategory {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "Description",
    nullable: true,
    length: 255,
  })
  description: string | null;

  @Column("character varying", { name: "Lo", nullable: true, length: 250 })
  lo: string | null;
}
