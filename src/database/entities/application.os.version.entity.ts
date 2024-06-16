import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Application } from "./application.entity";

@Index("PK_ApplicationOSVersion", ["id"], { unique: true })
@Entity("ApplicationOSVersion", { schema: "dbo" })
export class ApplicationOsVersion {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("int", { name: "OperatingSystem", nullable: true })
  operatingSystem: number | null;

  @Column("int", { name: "Major", nullable: true })
  major: number | null;

  @Column("int", { name: "Minor", nullable: true })
  minor: number | null;

  @Column("int", { name: "Patch", nullable: true })
  patch: number | null;

  @Column("int", { name: "VersionCode", nullable: true })
  versionCode: number | null;

  @Column("text", { name: "Notes", nullable: true })
  notes: string | null;

  @ManyToOne(
    () => Application,
    (application) => application.applicationOsVersions
  )
  @JoinColumn([{ name: "ApplicationID", referencedColumnName: "id" }])
  application: Application;

  @Column("bigint", { name: "ApplicationID", nullable: true })
  applicationId: number | null;
}
