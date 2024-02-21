import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Person } from "./person.entity";
import { NatureofWork } from "./nature.of.work.entity";
import { SourceofIncome } from "./source.of.income.entity";

@Index("PK_PersonWork", ["personWorkId"], { unique: true })
@Entity("PersonWork", { schema: "dbo", database: "TraxionPersonDB" })
export class PersonWork {
  @PrimaryGeneratedColumn({ type: "int", name: "PersonWorkID" })
  personWorkId: number;

  @Column("money", { name: "MonthlyIncome", nullable: true })
  monthlyIncome: number | null;

  @Column("nvarchar", {
    name: "SpecificNatureofWork",
    nullable: true,
    length: 4000,
    default: () => "''",
  })
  specificNatureofWork: string | null;

  @Column("nvarchar", {
    name: "SpecificSourceofIncome",
    nullable: true,
    length: 4000,
    default: () => "''",
  })
  specificSourceofIncome: string | null;

  @ManyToOne(() => Person, (person) => person.personWorks)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "personId" }])
  person: Person;

  @ManyToOne(() => NatureofWork, (natureofWork) => natureofWork.personWorks)
  @JoinColumn([
    { name: "NatureofWorkID", referencedColumnName: "natureofWorkId" },
  ])
  natureofWork: NatureofWork;

  @ManyToOne(
    () => SourceofIncome,
    (sourceofIncome) => sourceofIncome.personWorks
  )
  @JoinColumn([
    { name: "SourceofIncomeID", referencedColumnName: "sourceofIncomeId" },
  ])
  sourceofIncome: SourceofIncome;
}
