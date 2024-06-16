import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PK_InstitutionType", ["id"], { unique: true })
@Entity("InstitutionType", { schema: "dbo" })
export class InstitutionType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;
}
