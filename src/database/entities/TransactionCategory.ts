import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("TransactionCategory_pkey", ["id"], { unique: true })
@Entity("TransactionCategory", { schema: "public" })
export class TransactionCategory {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "Code",
    nullable: true,
    length: 30,
  })
  code: string | null;

  @Column("character varying", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @Column("character varying", {
    name: "Description",
    nullable: true,
    length: 255,
  })
  description: string | null;
}
