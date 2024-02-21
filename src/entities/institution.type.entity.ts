import { Column, Entity, Index, OneToMany } from "typeorm";
import { Institution } from "./institution.entity";

@Index("PK_institution_type", ["institutionTypeId"], { unique: true })
@Entity("InstitutionType", { schema: "dbo", database: "TraxionPayCoreDB" })
export class InstitutionType {
  @Column("int", { primary: true, name: "InstitutionTypeId" })
  institutionTypeId: number;

  @Column("varchar", { name: "Name", nullable: true, length: 50 })
  name: string | null;

  @OneToMany(() => Institution, (institution) => institution.institutionType)
  institutions: Institution[];
}
