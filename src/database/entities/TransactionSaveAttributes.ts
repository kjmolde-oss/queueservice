import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("TransactionSaveAttributes_pkey", ["id"], { unique: true })
@Entity("TransactionSaveAttributes", { schema: "public" })
export class TransactionSaveAttributes {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "TransactionSaveID", nullable: true })
  transactionSaveId: string | null;

  @Column("text", { name: "Attribute", nullable: true })
  attribute: string | null;

  @Column("text", { name: "Name", nullable: true })
  name: string | null;

  @Column("text", { name: "Value", nullable: true })
  value: string | null;
}
