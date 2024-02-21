import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from "typeorm";
import { EloadProvider } from "./eload.provider.entity";

@Index("PK_EloadProviderPrefixes", ["eloadProviderPrefixId"], { unique: true })
@Entity("EloadProviderPrefixes", { schema: "dbo", database: "TraxionPayCoreDB" })
export class EloadProviderPrefixes {
  @PrimaryGeneratedColumn({ type: "int", name: "EloadProviderPrefixID" })
  eloadProviderPrefixId: number;

  @Column("char", { name: "MobileNumberPrefix", nullable: true, length: 5 })
  mobileNumberPrefix: string | null;

  /*
  @ManyToOne(
    () => EloadProvider,
    (eloadProvider) => eloadProvider.eloadProviderPrefixes
  )
  @JoinColumn([
    { name: "EloadProviderID", referencedColumnName: "eloadProviderId" },
  ])
  eloadProvider: EloadProvider;
  */
}
