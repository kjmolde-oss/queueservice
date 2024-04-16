import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("BrandAttributeOption_pkey", ["id"], { unique: true })
@Entity("BrandAttributeOption", { schema: "public" })
export class BrandAttributeOption {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("character varying", { name: "Value", nullable: true, length: 255 })
  value: string | null;

  @Column("character varying", { name: "Key", nullable: true, length: 255 })
  key: string | null;

  @Column("bigint", { name: "BrandAttributeID", nullable: true })
  brandAttributeId: string | null;

  @Column("bigint", { name: "ChildAttributeID", nullable: true })
  childAttributeId: string | null;
}
