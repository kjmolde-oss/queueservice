import { Column, Entity, Index, OneToMany } from "typeorm";
import { PersonDevice } from "./person.device.entity";

@Index("PK_Device", ["deviceTypeId"], { unique: true })
@Entity("DeviceType", { schema: "dbo", database: "TraxionPersonDB" })
export class DeviceType {
  @Column("int", { primary: true, name: "DeviceTypeID" })
  deviceTypeId: number;

  @Column("varchar", { name: "Description", nullable: true, length: 50 })
  description: string | null;

  @OneToMany(() => PersonDevice, (personDevice) => personDevice.deviceType)
  personDevices: PersonDevice[];
}
