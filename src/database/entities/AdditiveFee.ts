import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("AdditiveFee_pkey", ["id"], { unique: true })
@Entity("AdditiveFee", { schema: "public" })
export class AdditiveFee {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "FeeID", nullable: true })
  feeId: string | null;

  @Column("integer", { name: "Amount", nullable: true })
  amount: number | null;

  @Column("bigint", { name: "AggregatorID", nullable: true })
  aggregatorId: string | null;
}
