import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { PersonIdentification } from "./person.identification.entity";

@Index(
  "ix_PersonIdentificationMedia_PersonIdentificationId",
  ["personIdentificationId"],
  {}
)
@Index("PK_person_identification_photo", ["id"], { unique: true })
@Entity("PersonIdentificationMedia", { schema: "dbo", database: "TraxionPersonDB" })
export class PersonIdentificationMedia {
  @PrimaryGeneratedColumn({ type: "bigint", name: "Id" })
  id: string;

  @Column("bigint", { name: "PersonIdentificationId", nullable: true })
  personIdentificationId: string | null;

  @Column("tinyint", { name: "Facade", nullable: true })
  facade: number | null;

  @Column("int", { name: "MediaType" })
  mediaType: number;

  @Column("varchar", { name: "URL", nullable: true, length: 256 })
  url: string | null;

  @ManyToOne(
    () => PersonIdentification,
    (personIdentification) => personIdentification.personIdentificationMedias
  )
  @JoinColumn([
    {
      name: "PersonIdentificationId",
      referencedColumnName: "personIdentificationId",
    },
  ])
  personIdentification: PersonIdentification;
}
