import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Application } from "./application.entity";

@Index("PK_ApplicationKey", ["applicationKeyId"], { unique: true })
@Entity("ApplicationKey", { schema: "dbo", database: "TraxionPersonDB" })
export class ApplicationKey {
  @PrimaryGeneratedColumn({ type: "int", name: "ApplicationKeyID" })
  applicationKeyId: number;

  @Column("varchar", { name: "APIKey", nullable: true, length: 200 })
  apiKey: string | null;

  @Column("varchar", { name: "TOTPSecretKey", nullable: true, length: 50 })
  totpSecretKey: string | null;

  @ManyToOne(() => Application, (application) => application.applicationKeys)
  @JoinColumn([
    { name: "ApplicationID", referencedColumnName: "applicationId" },
  ])
  application: Application;
}
