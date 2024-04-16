import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("BillerCatery_pkey", ["id"], { unique: true })
@Entity("BillerCatery", { schema: "public" })
export class BillerCatery {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "Name", nullable: true, length: 50 })
  name: string | null;

  @Column("character varying", { name: "Lo", nullable: true, length: 255 })
  lo: string | null;
}
