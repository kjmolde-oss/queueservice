import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("MerchantIntegration_pkey", ["id"], { unique: true })
@Entity("MerchantIntegration", { schema: "public" })
export class MerchantIntegration {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "Name", nullable: true, length: 255 })
  name: string | null;

  @Column("character varying", {
    name: "MerchantIntegrationCode",
    nullable: true,
    length: 128,
  })
  merchantIntegrationCode: string | null;
}
