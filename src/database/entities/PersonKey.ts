import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PersonKey_pkey", ["id"], { unique: true })
@Entity("PersonKey", { schema: "public" })
export class PersonKey {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: string | null;

  @Column("character varying", {
    name: "SecretKey",
    nullable: true,
    length: 128,
  })
  secretKey: string | null;
}
