import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Merchant } from "./merchant.entity";

@Index("PK_industry", ["industryId"], { unique: true })
@Entity("Industry", { schema: "dbo", database: "TraxionPayCoreDB" })
export class Industry {
  @PrimaryGeneratedColumn({ type: "int", name: "IndustryId" })
  industryId: number;

  @Column("varchar", { name: "Name", nullable: true, length: 50 })
  name: string | null;

  @OneToMany(() => Merchant, (merchant) => merchant.industry)
  merchants: Merchant[];
}
