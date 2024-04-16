import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("BillerAttributeOption_pkey", ["id"], { unique: true })
@Entity("BillerAttributeOption", { schema: "public" })
export class BillerAttributeOption {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "Value", nullable: true, length: 255 })
  value: string | null;

  @Column("character varying", { name: "Key", nullable: true, length: 255 })
  key: string | null;

  @Column("bigint", { name: "BillerAttributeID", nullable: true })
  billerAttributeId: string | null;

  @Column("bigint", { name: "ChildAttributeID", nullable: true })
  childAttributeId: string | null;
}
