import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Merchant } from "./merchant.entity";

@Index("PK_Industry", ["id"], { unique: true })
@Entity("Industry", { schema: "dbo" })
export class Industry {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @OneToMany(() => Merchant, (merchant) => merchant.industry)
  merchants: Merchant[];
}
