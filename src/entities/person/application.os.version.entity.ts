import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PK_ApplicationOSVersion", ["id"], { unique: true })
@Entity("ApplicationOSVersion", { schema: "dbo", database: "TraxionPersonDB" })
export class ApplicationOsVersion {
  @PrimaryGeneratedColumn({ type: "int", name: "ID" })
  id: number;

  @Column("int", { name: "ApplicationID", nullable: true })
  applicationId: number | null;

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

  @Column("varchar", { name: "Notes", nullable: true })
  notes: string | null;
}
