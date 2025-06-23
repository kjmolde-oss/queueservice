import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Person } from "./person.entity";
import { Country } from "./country.entity"; 
import { Application } from "./application.entity";

@Index("PK_PersonMetadata", ["id"], { unique: true })
@Entity("PersonMetadata", { schema: "dbo" })
export class PersonMetadata {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @ManyToOne(() => Person, (person) => person.personMetadatas)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "id" }])
  person: Person;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: number | null;

  @ManyToOne(() => Application, (application) => application.personMetadatas)
  @JoinColumn([{ name: "ApplicationID", referencedColumnName: "id" }])
  application: Application;

  @Column("bigint", { name: "ApplicationID", nullable: true })
  applicationId: number | null;

  @Column("varchar", { name: "Key", nullable: true, length: 255 })
  key: string | null;
  
  @Column("varchar", { name: "Value", nullable: true, length: 255 })
  value: string | null;

}
