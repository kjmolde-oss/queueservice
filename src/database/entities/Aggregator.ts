import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("Aggregator_pkey", ["id"], { unique: true })
@Entity("Aggregator", { schema: "public" })
export class Aggregator {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character", { name: "Code", nullable: true, length: 3 })
  code: string | null;

  @Column("character varying", { name: "Name", nullable: true, length: 100 })
  name: string | null;

  @Column("character varying", {
    name: "Description",
    nullable: true,
    length: 255,
  })
  description: string | null;
}
