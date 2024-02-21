import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity("ExtendedProperties", { schema: "dbo", database: "TraxionPayCoreDB" })
export class ExtendedProperties {
  @PrimaryGeneratedColumn({ type: "int", name: "ID" })
  id: number;

  @Column("nvarchar", { name: "schema_name", nullable: true, length: 128 })
  schemaName: string | null;

  @Column("nvarchar", { name: "table_name", length: 128 })
  tableName: string;

  @Column("int", { name: "column_id" })
  columnId: number;

  @Column("nvarchar", { name: "column_name", nullable: true, length: 128 })
  columnName: string | null;

  @Column("nvarchar", { name: "data_type", nullable: true, length: 128 })
  dataType: string | null;

  @Column("smallint", { name: "max_length" })
  maxLength: number;

  @Column("tinyint", { name: "precision" })
  precision: number;

  @Column("varchar", { name: "name", nullable: true })
  name: string | null;

  @Column("varchar", { name: "value", nullable: true })
  value: string | null;
}
