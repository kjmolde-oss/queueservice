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

@Index(
  "ix_PersonApplicationPersonApplication_PersonID_INC__ApplicationID",
  ["applicationId", "personId"],
  {}
)
@Index("PK_PersonApplication", ["id"], { unique: true })
@Entity("PersonApplication", { schema: "dbo", database: "TraxionPersonDB" })
export class PersonApplication {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("int", { name: "PersonID", nullable: true })
  personId: number | null;

  @Column("int", { name: "ApplicationID", nullable: true })
  applicationId: number | null;

  @Column("tinyint", { name: "IsValid", nullable: true, default: () => "(1)" })
  isValid: number | null;

  @Column("tinyint", { name: "IsRevoked", default: () => "(0)" })
  isRevoked: number;

  @ManyToOne(() => Person, (person) => person.personApplications)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "personId" }])
  person: Person;

  @ManyToOne(() => Application, (application) => application.personApplications)
  @JoinColumn([
    { name: "ApplicationID", referencedColumnName: "applicationId" },
  ])
  application: Application;
}
