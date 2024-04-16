import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("BrandAttributes_pkey", ["id"], { unique: true })
@Entity("BrandAttributes", { schema: "public" })
export class BrandAttributes {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "BrandID", nullable: true })
  brandId: string | null;

  @Column("character varying", {
    name: "Attribute",
    nullable: true,
    length: 50,
  })
  attribute: string | null;

  @Column("character varying", { name: "Name", nullable: true, length: 50 })
  name: string | null;

  @Column("integer", { name: "DataType", nullable: true })
  dataType: number | null;

  @Column("integer", { name: "IsRequired", nullable: true })
  isRequired: number | null;

  @Column("integer", { name: "InputType", nullable: true })
  inputType: number | null;
}
