import { Column, Entity, Index, OneToMany } from "typeorm";
import { PersonIdentification } from "./person.identification.entity";

@Index("PK_identification", ["identificationId"], { unique: true })
@Entity("Identification", { schema: "dbo", database: "TraxionPersonDB" })
export class Identification {
  @Column("int", { primary: true, name: "IdentificationId" })
  identificationId: number;

  @Column("varchar", { name: "Code", nullable: true, length: 50 })
  code: string | null;

  @Column("varchar", { name: "Name", nullable: true, length: 50 })
  name: string | null;

  /*
  @OneToMany(
    () => PersonIdentification,
    (personIdentification) => personIdentification.identification
  )
  personIdentifications: PersonIdentification[];
  */
}
