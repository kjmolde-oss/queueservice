import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("Brand_pkey", ["id"], { unique: true })
@Entity("Brand", { schema: "public" })
export class Brand {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "Name", nullable: true, length: 255 })
  name: string | null;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: string | null;

  @Column("bigint", { name: "ProviderTypeID", nullable: true })
  providerTypeId: string | null;
}
