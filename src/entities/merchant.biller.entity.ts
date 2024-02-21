import {
  Column,
  Entity,
  Index,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Biller } from "./biller.entity";

@Index("IX_MerchantBiller", ["institutionId"], { unique: true })
@Index("PK_MerchantBiller", ["id"], { unique: true })
@Entity("MerchantBiller", { schema: "dbo", database: "TraxionPayCoreDB" })
export class MerchantBiller {
  @PrimaryGeneratedColumn({ type: "int", name: "ID" })
  id: number;

  @Column("int", { name: "InstitutionID", unique: true })
  institutionId: number;

  @OneToOne(() => Biller, (biller) => biller.merchantBiller)
  @JoinColumn([
    { name: "InstitutionID", referencedColumnName: "institutionId" },
  ])
  institution: Biller;
}
