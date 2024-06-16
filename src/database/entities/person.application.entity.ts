import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Person } from "./person.entity";
import { Application } from "./application.entity";

@Index("PK_PersonApplication", ["id"], { unique: true })
@Entity("PersonApplication", { schema: "dbo" })
export class PersonApplication {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("bit", { name: "IsValid", nullable: true })
  isValid: boolean | null;

  @Column("bit", { name: "IsRevoked", nullable: true })
  isRevoked: boolean | null;

  @ManyToOne(() => Person, (person) => person.personApplications)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "id" }])
  person: Person;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: number | null;

  @ManyToOne(() => Application, (application) => application.personApplications)
  @JoinColumn([{ name: "ApplicationID", referencedColumnName: "id" }])
  application: Application;

  @Column("bigint", { name: "ApplicationID", nullable: true })
  applicationId: number | null;
}
