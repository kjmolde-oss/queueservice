import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("BancnetISO20022Message_pkey", ["id"], { unique: true })
@Entity("BancnetISO20022Message", { schema: "public" })
export class BancnetIso20022Message {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "Description",
    nullable: true,
    length: 128,
  })
  description: string | null;

  @Column("character varying", { name: "Code", nullable: true, length: 50 })
  code: string | null;
}
