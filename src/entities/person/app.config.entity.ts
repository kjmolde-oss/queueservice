import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Application } from "./application.entity";

@Index("PK_AppConfig", ["appConfigId"], { unique: true })
@Entity("AppConfig", { schema: "dbo", database: "TraxionPersonDB" })
export class AppConfig {
  @PrimaryGeneratedColumn({ type: "int", name: "AppConfigID" })
  appConfigId: number;

  @Column("varchar", { name: "EnvVariable", nullable: true, length: 255 })
  envVariable: string | null;

  @Column("varchar", { name: "Value", nullable: true, length: 255 })
  value: string | null;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @Column("int", { name: "Status", nullable: true })
  status: number | null;

  @ManyToOne(() => Application, (application) => application.appConfigs)
  @JoinColumn([
    { name: "ApplicationID", referencedColumnName: "applicationId" },
  ])
  application: Application;
}
