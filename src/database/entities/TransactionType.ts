import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("TransactionType_pkey", ["id"], { unique: true })
@Entity("TransactionType", { schema: "public" })
export class TransactionType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "Description",
    nullable: true,
    length: 255,
  })
  description: string | null;

  @Column("character varying", {
    name: "CommonDescription",
    nullable: true,
    length: 50,
  })
  commonDescription: string | null;

  @Column("bigint", { name: "CommonDescriptionID", nullable: true })
  commonDescriptionId: string | null;

  @Column("integer", { name: "EntryType" })
  entryType: number;
}
