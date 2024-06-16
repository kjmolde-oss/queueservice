import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { TransactionCode } from "./transaction.code.entity";

@Index("PK_TransactionCategory", ["id"], { unique: true })
@Entity("TransactionCategory", { schema: "dbo" })
export class TransactionCategory {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Code", nullable: true, length: 50 })
  code: string | null;

  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @OneToMany(
    () => TransactionCode,
    (transactionCode) => transactionCode.transactionCategory
  )
  transactionCodes: TransactionCode[];
}
