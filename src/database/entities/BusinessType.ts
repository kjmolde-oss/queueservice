import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("BusinessType_pkey", ["id"], { unique: true })
@Entity("BusinessType", { schema: "public" })
export class BusinessType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "Name", nullable: true, length: 255 })
  name: string | null;

  @Column("integer", { name: "ProcessType", nullable: true })
  processType: number | null;
}
