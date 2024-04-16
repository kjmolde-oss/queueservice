import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("ErrorTable_pkey", ["id"], { unique: true })
@Entity("ErrorTable", { schema: "public" })
export class ErrorTable {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "ProcedureName",
    nullable: true,
    length: 120,
  })
  procedureName: string | null;

  @Column("time without time zone", { name: "DateCreated", nullable: true })
  dateCreated: string | null;

  @Column("integer", { name: "ErrorNumber", nullable: true })
  errorNumber: number | null;
}
