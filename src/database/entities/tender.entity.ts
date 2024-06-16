import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { TransactionHeader } from "./transaction.header.entity";

@Index("PK_Tender", ["id"], { unique: true })
@Entity("Tender", { schema: "dbo" })
export class Tender {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @OneToMany(
    () => TransactionHeader,
    (transactionHeader) => transactionHeader.tender
  )
  transactionHeaders: TransactionHeader[];
}
