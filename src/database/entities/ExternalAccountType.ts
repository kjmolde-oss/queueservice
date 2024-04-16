import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("ExternalAccountType_pkey", ["id"], { unique: true })
@Entity("ExternalAccountType", { schema: "public" })
export class ExternalAccountType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "Name", nullable: true, length: 255 })
  name: string | null;
}
