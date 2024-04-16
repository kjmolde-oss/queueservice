import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("BancnetCancellationCode_pkey", ["id"], { unique: true })
@Entity("BancnetCancellationCode", { schema: "public" })
export class BancnetCancellationCode {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "Description",
    nullable: true,
    length: 50,
  })
  description: string | null;

  @Column("character varying", { name: "Code", nullable: true, length: 4 })
  code: string | null;
}
