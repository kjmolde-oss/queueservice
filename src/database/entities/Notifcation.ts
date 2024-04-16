import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("Notifcation_pkey", ["id"], { unique: true })
@Entity("Notifcation", { schema: "public" })
export class Notifcation {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "PersonCode",
    nullable: true,
    length: 128,
  })
  personCode: string | null;

  @Column("character varying", { name: "Title", nullable: true, length: 255 })
  title: string | null;

  @Column("text", { name: "Body", nullable: true })
  body: string | null;

  @Column("character varying", {
    name: "ApplicationName",
    nullable: true,
    length: 255,
  })
  applicationName: string | null;

  @Column("text", { name: "Image", nullable: true })
  image: string | null;

  @Column("text", { name: "Icon", nullable: true })
  icon: string | null;

  @Column("integer", { name: "Status", nullable: true })
  status: number | null;

  @Column("time without time zone", { name: "Created_at", nullable: true })
  createdAt: string | null;
}
