import { Controller } from "@nestjs/common";
import { MessagePattern } from "@nestjs/microservices";
import { Logger } from "nestjs-pino";
import { WalletService } from "./wallet.service";

@Controller()
export class WalletController {
  constructor(
    private readonly logger: Logger,
    private readonly walletService: WalletService,
  ) {}

  @MessagePattern({ cmd: 'credit-to-wallet' })
    async handleCreditToWallet(params): Promise<string> {
      console.log(params);
      this.logger.debug(
        params,
        'Received request to credit to wallet balance.',
        'Queue Service - Credit To Wallet'
      );
      return await this.walletService.creditToWallet(params);
    }

}