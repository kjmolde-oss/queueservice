import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("BancnetCancellationCode", { schema: "dbo", database: "TraxionPayCoreDB" })
export class BancnetCancellationCode {
  @PrimaryGeneratedColumn({ type: "int", name: "ID" })
  id: number;

  @Column("varchar", { name: "Description", nullable: true, length: 50 })
  description: string | null;

  @Column("varchar", { name: "Code", nullable: true, length: 4 })
  code: string | null;
}
