import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("AccountType_pkey", ["id"], { unique: true })
@Entity("AccountType", { schema: "public" })
export class AccountType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "Name", nullable: true, length: 128 })
  name: string | null;
}
