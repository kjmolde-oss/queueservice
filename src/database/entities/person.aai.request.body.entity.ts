import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Person } from "./person.entity";

@Index("PK_PersonAAIRequestBody", ["id"], { unique: true })
@Entity("PersonAAIRequestBody", { schema: "dbo" })
export class PersonAaiRequestBody {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "TransactionAAIID", nullable: true, length: 250 })
  transactionAaiid: string | null;

  @Column("text", { name: "RequestBody", nullable: true })
  requestBody: string | null;

  @Column("int", { name: "Status", nullable: true })
  status: number | null;

  @ManyToOne(() => Person, (person) => person.personAaiRequestBodies)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "id" }])
  person: Person;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: number | null;
}
