import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PaymentCategory_pkey", ["id"], { unique: true })
@Entity("PaymentCategory", { schema: "public" })
export class PaymentCategory {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "Name", nullable: true, length: 250 })
  name: string | null;

  @Column("character varying", { name: "Lo", nullable: true, length: 250 })
  lo: string | null;
}
