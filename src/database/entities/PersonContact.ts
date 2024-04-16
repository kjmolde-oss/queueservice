import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PersonContact_pkey", ["id"], { unique: true })
@Entity("PersonContact", { schema: "public" })
export class PersonContact {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: string | null;

  @Column("bigint", { name: "ContactOptionID", nullable: true })
  contactOptionId: string | null;

  @Column("character varying", { name: "Value", nullable: true, length: 255 })
  value: string | null;

  @Column("boolean", { name: "IsActive", nullable: true })
  isActive: boolean | null;

  @Column("boolean", { name: "IsPrimary", nullable: true })
  isPrimary: boolean | null;

  @Column("integer", { name: "VersionNumber", nullable: true })
  versionNumber: number | null;
}
