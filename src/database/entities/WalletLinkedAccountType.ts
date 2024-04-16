import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("WalletLinkedAccountType_pkey", ["id"], { unique: true })
@Entity("WalletLinkedAccountType", { schema: "public" })
export class WalletLinkedAccountType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "Description",
    nullable: true,
    length: 255,
  })
  description: string | null;
}
