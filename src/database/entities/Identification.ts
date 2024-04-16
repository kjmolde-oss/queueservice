import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("Identification_pkey", ["id"], { unique: true })
@Entity("Identification", { schema: "public" })
export class Identification {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "Code", nullable: true, length: 50 })
  code: string | null;

  @Column("character varying", { name: "Name", nullable: true, length: 50 })
  name: string | null;
}
