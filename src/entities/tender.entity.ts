import { Column, Entity, Index, OneToMany } from "typeorm";
import { TransactionHeader } from "./transaction.header.entity";

@Index("PK_tender", ["tenderId"], { unique: true })
@Entity("Tender", { schema: "dbo", database: "TraxionPayCoreDB" })
export class Tender {
  @Column("int", { primary: true, name: "TenderID" })
  tenderId: number;

  @Column("varchar", { name: "Name", nullable: true, length: 50 })
  name: string | null;

  @OneToMany(
    () => TransactionHeader,
    (transactionHeader) => transactionHeader.tender
  )
  transactionHeaders: TransactionHeader[];
}
