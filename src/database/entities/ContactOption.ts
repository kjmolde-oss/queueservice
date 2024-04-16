import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("ContactOption_pkey", ["id"], { unique: true })
@Entity("ContactOption", { schema: "public" })
export class ContactOption {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "Name", nullable: true, length: 50 })
  name: string | null;
}
