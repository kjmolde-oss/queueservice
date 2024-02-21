import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { Person } from "./person.entity";
import { DeviceType } from "./device.type.entity";

@Index("PK_PersonDevice", ["deviceId"], { unique: true })
@Entity("PersonDevice", { schema: "dbo", database: "TraxionPersonDB" })
export class PersonDevice {
  @PrimaryGeneratedColumn({ type: "int", name: "DeviceID" })
  deviceId: number;

  @Column("nvarchar", { name: "Description", nullable: true, length: 4000 })
  description: string | null;

  @ManyToOne(() => Person, (person) => person.personDevices)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "personId" }])
  person: Person;

  @ManyToOne(() => DeviceType, (deviceType) => deviceType.personDevices)
  @JoinColumn([{ name: "DeviceTypeID", referencedColumnName: "deviceTypeId" }])
  deviceType: DeviceType;
}
