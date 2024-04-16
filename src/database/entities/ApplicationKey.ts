import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("ApplicationKey_pkey", ["id"], { unique: true })
@Entity("ApplicationKey", { schema: "public" })
export class ApplicationKey {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "ApplicationID", nullable: true })
  applicationId: string | null;

  @Column("character varying", { name: "APIKey", nullable: true, length: 200 })
  apiKey: string | null;

  @Column("character varying", {
    name: "TOTPSecretKey",
    nullable: true,
    length: 50,
  })
  totpSecretKey: string | null;
}
