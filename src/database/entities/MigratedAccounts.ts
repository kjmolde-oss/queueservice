import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("MigratedAccounts_pkey", ["id"], { unique: true })
@Entity("MigratedAccounts", { schema: "public" })
export class MigratedAccounts {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: string | null;

  @Column("integer", { name: "Validator", nullable: true })
  validator: number | null;
}
