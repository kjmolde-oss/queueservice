import { HttpService } from "@nestjs/axios";
import { HttpStatus, Injectable } from "@nestjs/common";
import { RpcException } from "@nestjs/microservices";
import { InjectDataSource } from "@nestjs/typeorm";
import { Logger } from "nestjs-pino";
import { DataSource } from "typeorm";
import { HttpStatusCode } from "axios";
import { firstValueFrom } from "rxjs";
import { getPersonsTransactionalDetails } from "src/utils/helper.functions";

@Injectable()
export class TraxionrightService {
  private TRAXIONRIGHT_URL;
  private TRAXIONRIGHT_API_KEY;
  private TRAXIONRIGHT_ID;
  private AUTH_HEADERS;

  constructor(
    @InjectDataSource()
    private readonly dataSource: DataSource,
    private readonly httpService: HttpService,
    private readonly logger: Logger
  ) {
    this.TRAXIONRIGHT_URL = process.env.TRAXIONRIGHT_URL;
    this.TRAXIONRIGHT_API_KEY = process.env.TRAXIONRIGHT_API_KEY;
    this.TRAXIONRIGHT_ID = process.env.TRAXIONRIGHT_ID;

    // NOTE: to be updated depending on requirements
    this.AUTH_HEADERS = {
      Authorization: this.TRAXIONRIGHT_API_KEY,
    };
  }

  async buildData(params) {
    // fetch via wallet code
    let person = await getPersonsTransactionalDetails(
      this.dataSource.manager,
      params.accountNumber
    );

    // if deposit, set recipient to self
    if (params?.type == "DEPOSIT") {
      params.receivingAccountNumber = person.accountNumber;
    }

    // build transaction data
    let transaction = {
      type: params?.type ?? "TRANSFER",
      transactionId: params?.transactionId,
      timestamp: Date.now(),
      transactionState: "CREATED",
      originUserId: person.accountNumber,
      destinationUserId: params?.receivingAccountNumber ?? "",
      productType: "Digital",
      originAmountDetails: {
        transactionAmount: parseFloat(params?.amount),
        transactionCurrency: "PHP",
        country: "PH",
      },
      originPaymentDetails: {
        method: "WALLET",
      },
      destinationAmountDetails: {
        transactionAmount: parseFloat(params?.amount),
        transactionCurrency: "PHP",
        country: "PH",
      },
      destinationPaymentDetails: {
        method: "WALLET",
      },
    };

    // build user data
    let user = {
      userId: person.accountNumber,
      createdTimestamp: Date.now(),
      userType: person.merchantId ? "ENTITY" : "INDIVIDUAL", // check if merchant
      userDetails: {
        name: {
          firstName: person?.firstName ?? "",
          middleName: person?.middleName ?? "",
          lastName: person?.lastName ?? "",
        },
        countryOfResidence: "PH",
        countryOfNationality: "PH",
      },
      userStateDetails: {
        state: "ACTIVE", // NOTE: assume active (able to transact)
      },
      kycStatusDetails: {
        state: "SUCCESSFUL", // NOTE:: assume successful (able to transact)
      },
      contactDetails: {
        contactNumbers: person.contactInfo, // NOTE: wont throw an error even if mobile or email, just for recording
      },
    };

    if (user.userType == "ENTITY") {
      user["legalEntity"] = {
        companyGeneralDetails: {
          legalName: person?.businessName,
        },
      };
    }

    return {
      integrationId: this.TRAXIONRIGHT_ID,
      transaction,
      user,
    };
  }

  async verifyTransaction(params) {
    try {
      this.logger.debug(
        { data: params },
        "Transaction Verification Received: " + params?.transactionId,
        "Traxionright Service"
      );

      // NOTE: temporary env variable for disabling
      if (!parseInt(process.env.ENABLE_TRAXIONRIGHT)) {
        return true;
      }

      this.logger.debug(
        { data: params },
        "Transaction Verification Start: " + params?.transactionId,
        "Traxionright Service"
      );

      let data = await this.buildData(params);
      let url = this.TRAXIONRIGHT_URL + "transactions/verify";
      const response = await firstValueFrom(
        this.httpService.post(url, data, {
          headers: this.AUTH_HEADERS,
        })
      );

      this.logger.debug(
        { data: response.data },
        "Transaction Verification Success: " + params?.transactionId,
        "Traxionright Service"
      );
    } catch (error) {
      this.logger.error(
        { error },
        "Traxionright API call error. Transaction Verification Failed: " +
          params?.transactionId,
        "Traxionright Service"
      );
    }
  }

  async updateTransactionState(params) {
    try {
      this.logger.debug(
        { data: params },
        "Transaction Event Received: " + params?.transactionId,
        "Traxionright Service"
      );

      // NOTE: temporary env variable for disabling
      if (!parseInt(process.env.ENABLE_TRAXIONRIGHT)) {
        return true;
      }

      this.logger.debug(
        { data: params },
        "Transaction Event Start: " + params?.transactionId,
        "Traxionright Service"
      );

      let data = {
        timestamp: Date.now(),
        transactionId: params?.transactionId,
        updatedTransactionAttributes: {
          transactionState: params?.state ?? "DECLINED",
        },
      };
      let url = this.TRAXIONRIGHT_URL + "transactions/event";
      const response = await firstValueFrom(
        this.httpService.post(url, data, {
          headers: this.AUTH_HEADERS,
        })
      );

      this.logger.debug(
        { data: response.data },
        "Transaction Event Success: " + params?.transactionId,
        "Traxionright Service"
      );
    } catch (error) {
      this.logger.error(
        { error },
        "Traxionright API call error. Transaction Event Failed: " +
          params?.transactionId,
        "Traxionright Service"
      );
    }
  }
}
