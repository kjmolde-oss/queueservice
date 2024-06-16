import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PK_TransactionReference", ["id"], { unique: true })
@Entity("TransactionReference", { schema: "dbo" })
export class TransactionReference {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "ReferenceNumber", nullable: true, length: 7 })
  referenceNumber: string | null;

  @Column("bit", { name: "IsUsed", nullable: true })
  isUsed: boolean | null;
}
