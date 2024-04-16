import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("LinkedAccountCatery_pkey", ["id"], { unique: true })
@Entity("LinkedAccountCatery", { schema: "public" })
export class LinkedAccountCatery {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "Name", nullable: true, length: 50 })
  name: string | null;

  @Column("character varying", {
    name: "AccountCode",
    nullable: true,
    length: 255,
  })
  accountCode: string | null;
}
