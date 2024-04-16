import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("Tender_pkey", ["id"], { unique: true })
@Entity("Tender", { schema: "public" })
export class Tender {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "Name", nullable: true, length: 150 })
  name: string | null;
}
