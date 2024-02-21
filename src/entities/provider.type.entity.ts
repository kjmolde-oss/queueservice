import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Brand } from "./brand.entity";

@Index("PK_ProviderType", ["providerTypeId"], { unique: true })
@Entity("ProviderType", { schema: "dbo", database: "TraxionPayCoreDB" })
export class ProviderType {
  @PrimaryGeneratedColumn({ type: "int", name: "ProviderTypeID" })
  providerTypeId: number;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @OneToMany(() => Brand, (brand) => brand.providerType)
  brands: Brand[];
}
