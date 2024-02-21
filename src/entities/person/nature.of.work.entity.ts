import { Column, Entity, Index, OneToMany } from "typeorm";
import { PersonWork } from "./person.work.entity";

@Index("PK_NatureofWork", ["natureofWorkId"], { unique: true })
@Entity("NatureofWork", { schema: "dbo", database: "TraxionPersonDB" })
export class NatureofWork {
  @Column("int", { primary: true, name: "NatureofWorkID" })
  natureofWorkId: number;

  @Column("varchar", { name: "Name", nullable: true, length: 50 })
  name: string | null;

  @OneToMany(() => PersonWork, (personWork) => personWork.natureofWork)
  personWorks: PersonWork[];
}
