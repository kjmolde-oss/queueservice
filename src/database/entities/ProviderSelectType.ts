import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("ProviderSelectType_pkey", ["id"], { unique: true })
@Entity("ProviderSelectType", { schema: "public" })
export class ProviderSelectType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "ProviderTypeID", nullable: true })
  providerTypeId: string | null;

  @Column("bigint", { name: "ProviderSelectID", nullable: true })
  providerSelectId: string | null;
}
