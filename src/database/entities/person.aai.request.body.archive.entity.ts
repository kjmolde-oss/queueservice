import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Person } from "./person.entity";

@Index("PK_PersonAAIRequestBody_Archive", ["id"], { unique: true })
@Entity("PersonAAIRequestBody_Archive", { schema: "dbo" })
export class PersonAaiRequestBodyArchive {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "TransactionAAIID", nullable: true, length: 250 })
  transactionAaiid: string | null;

  @Column("text", { name: "RequestBody", nullable: true })
  requestBody: string | null;

  @Column("int", { name: "Status", nullable: true })
  status: number | null;

  @ManyToOne(() => Person, (person) => person.personAaiRequestBodyArchives)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "id" }])
  person: Person;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: number | null;
}
