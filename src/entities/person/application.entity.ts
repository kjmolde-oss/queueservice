import { Column, Entity, Index, OneToMany } from "typeorm";
import { AppConfig } from "./app.config.entity";
import { ApplicationKey } from "./application.key.entity";
import { PersonApplication } from "./person.application.entity";

@Index("PK_Application", ["applicationId"], { unique: true })
@Entity("Application", { schema: "dbo", database: "TraxionPersonDB" })
export class Application {
  @Column("int", { primary: true, name: "ApplicationID" })
  applicationId: number;

  @Column("varchar", { name: "ApplicationCode", nullable: true, length: 10 })
  applicationCode: string | null;

  @Column("varchar", { name: "Name", nullable: true, length: 50 })
  name: string | null;

  @OneToMany(() => AppConfig, (appConfig) => appConfig.application)
  appConfigs: AppConfig[];

  @OneToMany(
    () => ApplicationKey,
    (applicationKey) => applicationKey.application
  )
  applicationKeys: ApplicationKey[];

  @OneToMany(
    () => PersonApplication,
    (personApplication) => personApplication.application
  )
  personApplications: PersonApplication[];
}
