import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("WalletPermission_pkey", ["id"], { unique: true })
@Entity("WalletPermission", { schema: "public" })
export class WalletPermission {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "Name", nullable: true, length: 200 })
  name: string | null;

  @Column("character varying", {
    name: "Description",
    nullable: true,
    length: 200,
  })
  description: string | null;

  @Column("character varying", { name: "Value", nullable: true, length: 200 })
  value: string | null;
}
