import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Person } from "./person.entity";

@Index("PK_PersonCBSCode", ["id"], { unique: true })
@Entity("PersonCBSCode", { schema: "dbo" })
export class PersonCbsCode {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "CBSCode", nullable: true, length: 50 })
  cbsCode: string | null;

  @ManyToOne(() => Person, (person) => person.personCbsCodes)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "id" }])
  person: Person;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: number | null;
}
