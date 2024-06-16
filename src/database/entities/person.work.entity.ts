import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Person } from "./person.entity";
import { SourceOfIncome } from "./source.of.income.entity";
import { NatureOfWork } from "./nature.of.work.entity";

@Index("PK_PersonWork", ["id"], { unique: true })
@Entity("PersonWork", { schema: "dbo" })
export class PersonWork {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("bigint", { name: "MonthlyIncome", nullable: true })
  monthlyIncome: string | null;

  @Column("varchar", {
    name: "SpecificNatureofWork",
    nullable: true,
    length: 255,
  })
  specificNatureofWork: string | null;

  @Column("varchar", {
    name: "SpecificSourceofIncome",
    nullable: true,
    length: 255,
  })
  specificSourceofIncome: string | null;

  @ManyToOne(() => Person, (person) => person.personWorks)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "id" }])
  person: Person;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: number | null;

  @ManyToOne(() => NatureOfWork, (natureOfWork) => natureOfWork.personWorks)
  @JoinColumn([{ name: "NatureofWorkID", referencedColumnName: "id" }])
  natureofWork: NatureOfWork;

  @Column("bigint", { name: "NatureofWorkID", nullable: true })
  natureofWorkId: number | null;

  @ManyToOne(
    () => SourceOfIncome,
    (sourceOfIncome) => sourceOfIncome.personWorks
  )
  @JoinColumn([{ name: "SourceofIncomeID", referencedColumnName: "id" }])
  sourceofIncome: SourceOfIncome;

  @Column("bigint", { name: "SourceofIncomeID", nullable: true })
  sourceofIncomeID: number | null;
}
