import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Institution } from "./institution.entity";

@Index("PK_InstitutionQRPh", ["institutionQrPhId"], { unique: true })
@Entity("InstitutionQRPh", { schema: "dbo", database: "TraxionPayCoreDB" })
export class InstitutionQrPh {
  @PrimaryGeneratedColumn({ type: "int", name: "InstitutionQRPhID" })
  institutionQrPhId: number;

  @Column("int", { name: "IsQRPhAvailable", nullable: true })
  isQrPhAvailable: number | null;

  @Column("int", { name: "IsQRPhEnable", nullable: true })
  isQrPhEnable: number | null;

  @ManyToOne(() => Institution, (institution) => institution.institutionQrPhs)
  @JoinColumn([
    { name: "InstitutionID", referencedColumnName: "institutionId" },
  ])
  institution: Institution;
}
