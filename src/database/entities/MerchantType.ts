import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("MerchantType_pkey", ["id"], { unique: true })
@Entity("MerchantType", { schema: "public" })
export class MerchantType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "Name", nullable: true, length: 255 })
  name: string | null;
}
