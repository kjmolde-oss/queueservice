import {
  Column,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from "typeorm";

@Index("PK_QRPHMode3FundTransfers", ["id"], { unique: true })
@Entity("QRPHMode3FundTransfers", { schema: "dbo" })
export class QRPHMode3FundTransfers {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("bigint", { name: "ReferenceLabelID", nullable: true})
  referenceLabelId: number | null;

  @Column("varchar", { name: "ReferenceNumber", nullable: true, length: 150 })
  referenceNumber: string | null;

  @Column("bigint", { name: "Amount", nullable: true})
  amount: number | null;

  @Column("varchar", { name: "Type", nullable: true, length: 10 })
  type: string | null;

  @Column("datetime", { name: "DateTimeCreated", nullable: true })
  dateTimeCreated: Date | null;
}
