import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("BusinessRule_pkey", ["id"], { unique: true })
@Entity("BusinessRule", { schema: "public" })
export class BusinessRule {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "Name", nullable: true, length: 200 })
  name: string | null;

  @Column("character varying", {
    name: "Description",
    nullable: true,
    length: 200,
  })
  description: string | null;

  @Column("character varying", { name: "Value", nullable: true, length: 200 })
  value: string | null;
}
