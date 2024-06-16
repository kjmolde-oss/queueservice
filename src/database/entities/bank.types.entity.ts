import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PK_BankTypes", ["id"], { unique: true })
@Entity("BankTypes", { schema: "dbo" })
export class BankTypes {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;
}
