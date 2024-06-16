import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Identification } from "./identification.entity";

@Index("PK_PersonIdentificationMedia", ["id"], { unique: true })
@Entity("PersonIdentificationMedia", { schema: "dbo" })
export class PersonIdentificationMedia {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("tinyint", { name: "Facade", nullable: true })
  facade: number | null;

  @Column("int", { name: "MediaType", nullable: true })
  mediaType: number | null;

  @Column("varchar", { name: "URL", nullable: true, length: 255 })
  url: string | null;

  @ManyToOne(
    () => Identification,
    (identification) => identification.personIdentificationMedias
  )
  @JoinColumn([{ name: "IdentificationID", referencedColumnName: "id" }])
  identification: Identification;

  @Column("bigint", { name: "IdentificationID", nullable: true })
  identificationId: number | null;
}
