import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("TransactionCode_pkey", ["id"], { unique: true })
@Entity("TransactionCode", { schema: "public" })
export class TransactionCode {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "TransactionCode",
    nullable: true,
    length: 30,
  })
  transactionCode: string | null;

  @Column("character varying", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @Column("character varying", {
    name: "Description",
    nullable: true,
    length: 255,
  })
  description: string | null;

  @Column("bigint", { name: "TransactionCategoryID", nullable: true })
  transactionCategoryId: string | null;

  @Column("bigint", { name: "FundSourceTypeID", nullable: true })
  fundSourceTypeId: string | null;

  @Column("bigint", { name: "FundDestinationTypeID", nullable: true })
  fundDestinationTypeId: string | null;

  @Column("bigint", { name: "AggregatorID", nullable: true })
  aggregatorId: string | null;
}
