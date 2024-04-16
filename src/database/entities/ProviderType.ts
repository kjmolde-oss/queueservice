import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("ProviderType_pkey", ["id"], { unique: true })
@Entity("ProviderType", { schema: "public" })
export class ProviderType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "Description",
    nullable: true,
    length: 255,
  })
  description: string | null;
}
