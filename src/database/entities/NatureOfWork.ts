import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("NatureOfWork_pkey", ["id"], { unique: true })
@Entity("NatureOfWork", { schema: "public" })
export class NatureOfWork {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "Name", nullable: true, length: 50 })
  name: string | null;
}
