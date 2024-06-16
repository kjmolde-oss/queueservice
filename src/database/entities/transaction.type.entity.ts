import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { TransactionCodeTypeRelation } from "./transaction.code.type.relation.entity";
import { Ledger } from "./ledger.entity";

@Index("PK_TransactionType", ["id"], { unique: true })
@Entity("TransactionType", { schema: "dbo" })
export class TransactionType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @Column("varchar", { name: "CommonDescription", nullable: true, length: 50 })
  commonDescription: string | null;

  @Column("bigint", { name: "CommonDescriptionID", nullable: true })
  commonDescriptionId: string | null;

  @Column("int", { name: "EntryType", nullable: true })
  entryType: number | null;

  @OneToMany(
    () => TransactionCodeTypeRelation,
    (transactionCodeTypeRelation) => transactionCodeTypeRelation.transactionType
  )
  transactionCodeTypeRelations: TransactionCodeTypeRelation[];
}
