import { Column, Entity, Index, PrimaryGeneratedColumn } from "typeorm";

@Index("PersonDevice_pkey", ["id"], { unique: true })
@Entity("PersonDevice", { schema: "public" })
export class PersonDevice {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: string;

  @Column("bigint", { name: "PersonID", nullable: true })
  personId: string | null;

  @Column("bigint", { name: "DeviceTypeID", nullable: true })
  deviceTypeId: string | null;

  @Column("character varying", {
    name: "Description",
    nullable: true,
    length: 4000,
  })
  description: string | null;
}
