import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("MerchantBiller_pkey", ["id"], { unique: true })
@Entity("MerchantBiller", { schema: "public" })
export class MerchantBiller {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "InstitutionID" })
  institutionId: string;
}
