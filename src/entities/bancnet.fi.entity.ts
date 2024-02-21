import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("BancnetFI", { schema: "dbo", database: "TraxionPayCoreDB" })
export class BancnetFi {
  @PrimaryGeneratedColumn({ type: "int", name: "Id" })
  id: number;

  @Column("varchar", { name: "BankName", nullable: true, length: 128 })
  bankName: string | null;

  @Column("varchar", { name: "BankCode", nullable: true, length: 4 })
  bankCode: string | null;

  @Column("varchar", { name: "BankMnemonic", nullable: true, length: 3 })
  bankMnemonic: string | null;

  @Column("varchar", { name: "BIC", nullable: true, length: 11 })
  bic: string | null;
}
