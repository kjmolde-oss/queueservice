import {
  Column,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
} from "typeorm";
import { PersonWork } from "./person.work.entity";

@Index("PK_NatureOfWork", ["id"], { unique: true })
@Entity("NatureOfWork", { schema: "dbo" })
export class NatureOfWork {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("varchar", { name: "Name", nullable: true, length: 150 })
  name: string | null;

  @OneToMany(() => PersonWork, (personWork) => personWork.natureofWork)
  personWorks: PersonWork[];
}
