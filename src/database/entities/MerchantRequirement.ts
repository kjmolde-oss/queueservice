import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("MerchantRequirement_pkey", ["id"], { unique: true })
@Entity("MerchantRequirement", { schema: "public" })
export class MerchantRequirement {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "Description",
    nullable: true,
    length: 255,
  })
  description: string | null;
}
