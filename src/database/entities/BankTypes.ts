import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("BankTypes_pkey", ["id"], { unique: true })
@Entity("BankTypes", { schema: "public" })
export class BankTypes {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "Description",
    nullable: true,
    length: 120,
  })
  description: string | null;
}
