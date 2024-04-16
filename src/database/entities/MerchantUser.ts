import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("MerchantUser_pkey", ["id"], { unique: true })
@Entity("MerchantUser", { schema: "public" })
export class MerchantUser {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "MerchantID", nullable: true })
  merchantId: string | null;

  @Column("bigint", { name: "UserID", nullable: true })
  userId: string | null;
}
