import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("AppConfig_pkey", ["id"], { unique: true })
@Entity("AppConfig", { schema: "public" })
export class AppConfig {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "ApplicationID", nullable: true })
  applicationId: string | null;

  @Column("character varying", {
    name: "EnvVariable",
    nullable: true,
    length: 255,
  })
  envVariable: string | null;

  @Column("character varying", { name: "Value", nullable: true, length: 255 })
  value: string | null;

  @Column("character varying", {
    name: "Description",
    nullable: true,
    length: 255,
  })
  description: string | null;

  @Column("integer", { name: "Status", nullable: true })
  status: number | null;
}
