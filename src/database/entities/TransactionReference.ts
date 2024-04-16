import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("TransactionReference_pkey", ["id"], { unique: true })
@Entity("TransactionReference", { schema: "public" })
export class TransactionReference {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "ref_no", length: 7 })
  refNo: string;

  @Column("boolean", { name: "isUsed" })
  isUsed: boolean;
}
