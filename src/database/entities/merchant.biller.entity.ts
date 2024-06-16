import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Institution } from "./institution.entity";

@Index("PK_MerchantBiller", ["id"], { unique: true })
@Entity("MerchantBiller", { schema: "dbo" })
export class MerchantBiller {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @ManyToOne(() => Institution, (institution) => institution.merchantBillers)
  @JoinColumn([{ name: "InstitutionID", referencedColumnName: "id" }])
  institution: Institution;

  @Column("bigint", { name: "InstitutionID", nullable: true })
  institutionId: number | null;
}
