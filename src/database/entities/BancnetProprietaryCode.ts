import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("BancnetProprietaryCode_pkey", ["id"], { unique: true })
@Entity("BancnetProprietaryCode", { schema: "public" })
export class BancnetProprietaryCode {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "Description",
    nullable: true,
    length: 128,
  })
  description: string | null;

  @Column("character varying", { name: "Code", nullable: true, length: 4 })
  code: string | null;
}
