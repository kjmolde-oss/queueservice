import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("AggregatorType_pkey", ["id"], { unique: true })
@Entity("AggregatorType", { schema: "public" })
export class AggregatorType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "Name", nullable: true, length: 50 })
  name: string | null;
}
