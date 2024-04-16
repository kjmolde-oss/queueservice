import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("InstitutionType_pkey", ["id"], { unique: true })
@Entity("InstitutionType", { schema: "public" })
export class InstitutionType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "Name", nullable: true, length: 50 })
  name: string | null;
}
