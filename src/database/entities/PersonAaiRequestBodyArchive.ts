import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PersonAAIRequestBody_Archive_pkey", ["id"], { unique: true })
@Entity("PersonAAIRequestBody_Archive", { schema: "public" })
export class PersonAaiRequestBodyArchive {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: string | null;

  @Column("character varying", {
    name: "TransactionAAIID",
    nullable: true,
    length: 250,
  })
  transactionAaiid: string | null;

  @Column("text", { name: "RequestBody", nullable: true })
  requestBody: string | null;

  @Column("integer", { name: "Status", nullable: true })
  status: number | null;
}
