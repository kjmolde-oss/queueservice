import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("BancnetProprietaryCode", { schema: "dbo", database: "TraxionPayCoreDB" })
export class BancnetProprietaryCode {
  @PrimaryGeneratedColumn({ type: "int", name: "ID" })
  id: number;

  @Column("varchar", { name: "Description", nullable: true, length: 128 })
  description: string | null;

  @Column("varchar", { name: "Code", nullable: true, length: 4 })
  code: string | null;
}
