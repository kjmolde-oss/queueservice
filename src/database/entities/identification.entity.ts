import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { PersonIdentification } from "./person.identification.entity";
import { PersonIdentificationMedia } from "./person.identification.media.entity";

@Index("PK_Identification", ["id"], { unique: true })
@Entity("Identification", { schema: "dbo" })
export class Identification {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Code", nullable: true, length: 50 })
  code: string | null;

  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @OneToMany(
    () => PersonIdentification,
    (personIdentification) => personIdentification.identification
  )
  personIdentifications: PersonIdentification[];

  @OneToMany(
    () => PersonIdentificationMedia,
    (personIdentificationMedia) => personIdentificationMedia.identification
  )
  personIdentificationMedias: PersonIdentificationMedia[];
}
