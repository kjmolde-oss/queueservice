import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Person } from "./person.entity";
import { Identification } from "./identification.identity";
import { PersonIdentificationMedia } from "./person.identification.media.entity";

@Index("PK_person_identification", ["personIdentificationId"], { unique: true })
@Entity("PersonIdentification", { schema: "dbo", database: "TraxionPersonDB" })
export class PersonIdentification {
  @PrimaryGeneratedColumn({ type: "bigint", name: "PersonIdentificationId" })
  personIdentificationId: string;

  @Column("varchar", {
    name: "IdentificationNumber",
    nullable: true,
    length: 50,
  })
  identificationNumber: string | null;

  @Column("tinyint", {
    name: "IsApproved",
    nullable: true,
    default: () => "(0)",
  })
  isApproved: number | null;

  @Column("tinyint", { name: "IsRevoked", default: () => "'0'" })
  isRevoked: number;

  @ManyToOne(() => Person, (person) => person.personIdentifications)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "personId" }])
  person: Person;

  /*
  @ManyToOne(
    () => Identification,
    (identification) => identification.personIdentifications
  )
  @JoinColumn([
    { name: "IdentificationId", referencedColumnName: "identificationId" },
  ])
  identification: Identification;
  */

  @OneToMany(
    () => PersonIdentificationMedia,
    (personIdentificationMedia) =>
      personIdentificationMedia.personIdentification
  )
  personIdentificationMedias: PersonIdentificationMedia[];
}
