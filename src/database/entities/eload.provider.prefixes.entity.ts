import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { EloadProvider } from "./eload.provider.entity";

@Index("PK_EloadProviderPrefixes", ["id"], { unique: true })
@Entity("EloadProviderPrefixes", { schema: "dbo" })
export class EloadProviderPrefixes {
  @PrimaryGeneratedColumn({ type: "bigint", name: "ID" })
  id: number;

  @Column("char", { name: "MobileNumberPrefix", nullable: true, length: 5 })
  mobileNumberPrefix: string | null;

  @ManyToOne(
    () => EloadProvider,
    (eloadProvider) => eloadProvider.eloadProviderPrefixes
  )
  @JoinColumn([{ name: "EloadProviderID", referencedColumnName: "id" }])
  eloadProvider: EloadProvider;

  @Column("bigint", { name: "EloadProviderID", nullable: true })
  eloadProviderId: number | null;
}
