import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Brand } from "./brand.entity";

@Index("PK_ProviderType", ["id"], { unique: true })
@Entity("ProviderType", { schema: "dbo" })
export class ProviderType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @OneToMany(() => Brand, (brand) => brand.providerType)
  brands: Brand[];
}
