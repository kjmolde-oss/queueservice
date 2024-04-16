import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("Role_pkey", ["id"], { unique: true })
@Entity("Role", { schema: "public" })
export class Role {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "Name", nullable: true, length: 50 })
  name: string | null;

  @Column("character varying", {
    name: "FriendlyName",
    nullable: true,
    length: 50,
  })
  friendlyName: string | null;

  @Column("character varying", {
    name: "Description",
    nullable: true,
    length: 50,
  })
  description: string | null;
}
