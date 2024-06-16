import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { BrandAttributeOption } from "./brand.attribute.option.entity";
import { Brand } from "./brand.entity";

@Index("PK_BrandAttributes", ["id"], { unique: true })
@Entity("BrandAttributes", { schema: "dbo" })
export class BrandAttributes {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Attribute", nullable: true, length: 150 })
  attribute: string | null;

  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @Column("int", { name: "DataType", nullable: true })
  dataType: number | null;

  @Column("int", { name: "IsRequired", nullable: true })
  isRequired: number | null;

  @Column("int", { name: "InputType", nullable: true })
  inputType: number | null;

  @OneToMany(
    () => BrandAttributeOption,
    (brandAttributeOption) => brandAttributeOption.brandAttribute
  )
  brandAttributeOptions: BrandAttributeOption[];

  @ManyToOne(() => Brand, (brand) => brand.brandAttributes)
  @JoinColumn([{ name: "BrandID", referencedColumnName: "id" }])
  brand: Brand;

  @Column("bigint", { name: "BrandID", nullable: true })
  randId: number | null;
}
