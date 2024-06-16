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

@Index("PK_PersonDevice", ["id"], { unique: true })
@Entity("PersonDevice", { schema: "dbo" })
export class PersonDevice {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("text", { name: "Description", nullable: true })
  description: string | null;

  @ManyToOne(() => Person, (person) => person.personDevices)
  @JoinColumn([{ name: "PersonID", referencedColumnName: "id" }])
  person: Person;

  @ManyToOne(() => DeviceType, (deviceType) => deviceType.personDevices)
  @JoinColumn([{ name: "DeviceTypeID", referencedColumnName: "id" }])
  deviceType: DeviceType;

  @Column("bigint", { name: "DeviceTypeID", nullable: true })
  deviceTypeId: number | null;
}
