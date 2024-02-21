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

@Index("PK_BrandAttributes", ["brandAttributeId"], { unique: true })
@Entity("BrandAttributes", { schema: "dbo", database: "TraxionPayCoreDB" })
export class BrandAttributes {
  @PrimaryGeneratedColumn({ type: "int", name: "BrandAttributeID" })
  brandAttributeId: number;

  @Column("varchar", { name: "Attribute", nullable: true, length: 50 })
  attribute: string | null;

  @Column("varchar", { name: "Name", nullable: true, length: 50 })
  name: string | null;

  @Column("int", { name: "DataType", nullable: true })
  dataType: number | null;

  @Column("int", { name: "IsRequired", nullable: true, default: () => "(0)" })
  isRequired: number | null;

  @Column("int", { name: "InputType", nullable: true })
  inputType: number | null;

  @OneToMany(
    () => BrandAttributeOption,
    (brandAttributeOption) => brandAttributeOption.brandAttribute
  )
  brandAttributeOptions: BrandAttributeOption[];

  @ManyToOne(() => Brand, (brand) => brand.brandAttributes)
  @JoinColumn([{ name: "BrandID", referencedColumnName: "brandId" }])
  brand: Brand;
}
