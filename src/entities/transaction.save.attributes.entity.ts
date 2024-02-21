import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { TransactionSave } from "./transaction.save.entity";

@Index("PK_TransactionSaveAttributes", ["transactionSaveAttributesId"], {
  unique: true,
})
@Entity("TransactionSaveAttributes", { schema: "dbo", database: "TraxionPayCoreDB" })
export class TransactionSaveAttributes {
  @PrimaryGeneratedColumn({ type: "int", name: "TransactionSaveAttributesID" })
  transactionSaveAttributesId: number;

  @Column("nvarchar", { name: "Attribute", nullable: true })
  attribute: string | null;

  @Column("nvarchar", { name: "Value", nullable: true })
  value: string | null;

  @ManyToOne(
    () => TransactionSave,
    (transactionSave) => transactionSave.transactionSaveAttributes
  )
  @JoinColumn([
    { name: "TransactionSaveID", referencedColumnName: "transactionSaveId" },
  ])
  transactionSave: TransactionSave;
}
