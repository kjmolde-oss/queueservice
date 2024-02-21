import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Person } from "./person.entity";

@Index("PK_PersonCBSCode", ["personCbsCodeId"], { unique: true })
@Entity("PersonCBSCode", { schema: "dbo", database: "TraxionPersonDB" })
export class PersonCbsCode {
  @PrimaryGeneratedColumn({ type: "int", name: "PersonCBSCodeID" })
  personCbsCodeId: number;

  @Column("varchar", { name: "CBSCode", nullable: true, length: 50 })
  cbsCode: string | null;

  @ManyToOne(() => Person, (person) => person.personCbsCodes)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "personId" }])
  person: Person;
}
