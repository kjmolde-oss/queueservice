import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PersonWork_pkey", ["id"], { unique: true })
@Entity("PersonWork", { schema: "public" })
export class PersonWork {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: string | null;

  @Column("bigint", { name: "NatureofWorkID", nullable: true })
  natureofWorkId: string | null;

  @Column("bigint", { name: "SourceofIncomeID", nullable: true })
  sourceofIncomeId: string | null;

  @Column("bigint", { name: "MonthlyIncome", nullable: true })
  monthlyIncome: string | null;

  @Column("text", { name: "SpecificNatureofWork", nullable: true })
  specificNatureofWork: string | null;

  @Column("text", { name: "SpecificSourceofIncome", nullable: true })
  specificSourceofIncome: string | null;
}
