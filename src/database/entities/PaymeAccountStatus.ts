import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PaymeAccountStatus_pkey", ["id"], { unique: true })
@Entity("PaymeAccountStatus", { schema: "public" })
export class PaymeAccountStatus {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "Description",
    nullable: true,
    length: 200,
  })
  description: string | null;
}
