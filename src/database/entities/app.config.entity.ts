import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Application } from "./application.entity";

@Index("PK_AppConfig", ["id"], { unique: true })
@Entity("AppConfig", { schema: "dbo" })
export class AppConfig {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "EnvVariable", nullable: true, length: 255 })
  envVariable: string | null;

  @Column("varchar", { name: "Value", nullable: true, length: 255 })
  value: string | null;

  @Column("varchar", { name: "Description", nullable: true, length: 255 })
  description: string | null;

  @Column("int", { name: "Status", nullable: true })
  status: number | null;

  @ManyToOne(() => Application, (application) => application.appConfigs)
  @JoinColumn([{ name: "ApplicationID", referencedColumnName: "id" }])
  application: Application;

  @Column("bigint", { name: "ApplicationID", nullable: true })
  applicationId: number | null;
}
