import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("UserConfig_pkey", ["id"], { unique: true })
@Entity("UserConfig", { schema: "public" })
export class UserConfig {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "UserID", nullable: true })
  userId: string | null;

  @Column("character varying", { name: "Key", nullable: true, length: 255 })
  key: string | null;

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
