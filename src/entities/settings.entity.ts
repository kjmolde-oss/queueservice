import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PK_Settings", ["id"], { unique: true })
@Entity("Settings", { schema: "dbo", database: "TraxionPayCoreDB" })
export class Settings {
  @PrimaryGeneratedColumn({ type: "int", name: "ID" })
  id: number;

  @Column("nvarchar", { name: "Key", nullable: true, length: 50 })
  key: string | null;

  @Column("nvarchar", { name: "Value", nullable: true })
  value: string | null;
}
