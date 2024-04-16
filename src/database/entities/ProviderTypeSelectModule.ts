import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("ProviderTypeSelectModule_pkey", ["id"], { unique: true })
@Entity("ProviderTypeSelectModule", { schema: "public" })
export class ProviderTypeSelectModule {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "Description",
    nullable: true,
    length: 150,
  })
  description: string | null;
}
