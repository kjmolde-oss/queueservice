import { Column, Entity, Index, OneToMany } from "typeorm";
import { PersonWork } from "./person.work.entity";

@Index("PK_SourceofIncome", ["sourceofIncomeId"], { unique: true })
@Entity("SourceofIncome", { schema: "dbo", database: "TraxionPersonDB" })
export class SourceofIncome {
  @Column("int", { primary: true, name: "SourceofIncomeID" })
  sourceofIncomeId: number;

  @Column("varchar", { name: "Name", nullable: true, length: 50 })
  name: string | null;

  @OneToMany(() => PersonWork, (personWork) => personWork.sourceofIncome)
  personWorks: PersonWork[];
}
