import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { TransactionCode } from "./transaction.code.entity";

@Index("PK_FundSource", ["id"], { unique: true })
@Entity("FundSource", { schema: "dbo" })
export class FundSource {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Code", nullable: true, length: 10 })
  code: string | null;

  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @OneToMany(
    () => TransactionCode,
    (transactionCode) => transactionCode.fundSourceType
  )
  transactionCodes: TransactionCode[];

  @OneToMany(
    () => TransactionCode,
    (transactionCode) => transactionCode.fundDestinationType
  )
  transactionCodes2: TransactionCode[];
}
