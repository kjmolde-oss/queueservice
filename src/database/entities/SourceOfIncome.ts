import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("SourceOfIncome_pkey", ["id"], { unique: true })
@Entity("SourceOfIncome", { schema: "public" })
export class SourceOfIncome {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "Name", nullable: true, length: 50 })
  name: string | null;
}
