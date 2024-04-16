import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PersonIdentificationMedia_pkey", ["id"], { unique: true })
@Entity("PersonIdentificationMedia", { schema: "public" })
export class PersonIdentificationMedia {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "PersonIdentificationId", nullable: true })
  personIdentificationId: string | null;

  @Column("smallint", { name: "Facade", nullable: true })
  facade: number | null;

  @Column("integer", { name: "MediaType", nullable: true })
  mediaType: number | null;

  @Column("character varying", { name: "URL", nullable: true, length: 256 })
  url: string | null;
}
