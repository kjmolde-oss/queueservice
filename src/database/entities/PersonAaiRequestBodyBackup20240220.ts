import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PersonAAIRequestBody_Backup20240220_pkey", ["id"], { unique: true })
@Entity("PersonAAIRequestBody_Backup20240220", { schema: "public" })
export class PersonAaiRequestBodyBackup20240220 {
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
