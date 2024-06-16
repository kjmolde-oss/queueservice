import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { PersonDevice } from "./person.device.entity";

@Index("PK_DeviceType", ["id"], { unique: true })
@Entity("DeviceType", { schema: "dbo" })
export class DeviceType {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Description", nullable: true, length: 50 })
  description: string | null;

  @OneToMany(() => PersonDevice, (personDevice) => personDevice.deviceType)
  personDevices: PersonDevice[];
}
