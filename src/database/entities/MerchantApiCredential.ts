import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("MerchantApiCredential_pkey", ["id"], { unique: true })
@Entity("MerchantApiCredential", { schema: "public" })
export class MerchantApiCredential {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: string | null;

  @Column("character varying", { name: "APIKey", nullable: true, length: 128 })
  apiKey: string | null;

  @Column("integer", { name: "Status", nullable: true })
  status: number | null;
}
