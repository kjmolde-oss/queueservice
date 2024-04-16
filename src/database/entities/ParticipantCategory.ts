import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("ParticipantCategory_pkey", ["id"], { unique: true })
@Entity("ParticipantCategory", { schema: "public" })
export class ParticipantCategory {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "Description",
    nullable: true,
    length: 120,
  })
  description: string | null;
}
