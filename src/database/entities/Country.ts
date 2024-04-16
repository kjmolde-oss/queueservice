import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("Country_pkey", ["id"], { unique: true })
@Entity("Country", { schema: "public" })
export class Country {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "Country", nullable: true, length: 400 })
  country: string | null;

  @Column("character", { name: "Country2Code", nullable: true, length: 2 })
  country2Code: string | null;

  @Column("character", { name: "Country3Code", nullable: true, length: 3 })
  country3Code: string | null;
}
