import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PersonCBSCode_pkey", ["id"], { unique: true })
@Entity("PersonCBSCode", { schema: "public" })
export class PersonCbsCode {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: string | null;

  @Column("character varying", { name: "CBSCode", nullable: true, length: 50 })
  cbsCode: string | null;
}
