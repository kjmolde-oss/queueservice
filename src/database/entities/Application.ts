import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("Application_pkey", ["id"], { unique: true })
@Entity("Application", { schema: "public" })
export class Application {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", {
    name: "ApplicationCode",
    nullable: true,
    length: 10,
  })
  applicationCode: string | null;

  @Column("character varying", { name: "Name", nullable: true, length: 50 })
  name: string | null;
}
