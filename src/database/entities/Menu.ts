import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("Menu_pkey", ["id"], { unique: true })
@Entity("Menu", { schema: "public" })
export class Menu {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "MenuName",
    nullable: true,
    length: 250,
  })
  menuName: string | null;

  @Column("character varying", {
    name: "MenuIcon",
    nullable: true,
    length: 250,
  })
  menuIcon: string | null;

  @Column("character varying", { name: "URL", nullable: true, length: 250 })
  url: string | null;

  @Column("integer", { name: "MenuGroup", nullable: true })
  menuGroup: number | null;
}
