import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Person } from "./person.entity";

@Index("ix_PersonKey_PersonID_SecretKey", ["secretKey", "personId"], {})
@Index("PK_PersonKey", ["id"], { unique: true })
@Entity("PersonKey", { schema: "dbo", database: "TraxionPersonDB" })
export class PersonKey {
  @PrimaryGeneratedColumn({ type: "int", name: "ID" })
  id: number;

  @Column("int", { name: "PersonID", nullable: true })
  personId: number | null;

  @Column("varchar", { name: "SecretKey", nullable: true, length: 128 })
  secretKey: string | null;

  @ManyToOne(() => Person, (person) => person.personKeys)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "personId" }])
  person: Person;
}
