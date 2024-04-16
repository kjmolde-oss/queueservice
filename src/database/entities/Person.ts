import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("Person_pkey", ["id"], { unique: true })
@Entity("Person", { schema: "public" })
export class Person {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: string | null;

  @Column("character varying", {
    name: "PersonCode",
    nullable: true,
    length: 128,
  })
  personCode: string | null;
}
