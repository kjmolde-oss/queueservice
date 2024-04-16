import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("Industry_pkey", ["id"], { unique: true })
@Entity("Industry", { schema: "public" })
export class Industry {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "Name", nullable: true, length: 50 })
  name: string | null;
}
