import { Injectable, Logger } from '@nestjs/common';
import * as ntpClient from 'ntp-client';

@Injectable()
export class NtpService {
  private readonly logger = new Logger(NtpService.name);
  private readonly ntpHost = 'time.traxiontech.net';
  private readonly ntpPort = 123;
  private readonly cacheDurationMs = 60000; // 60 seconds

  private cachedNtpTime: Date | null = null;
  private cachedFetchedAt: Date | null = null;

  async getNetworkTime(): Promise<Date> {
    const now = new Date();

    /* if cached use it, with adjusted drift */
    if (
      this.cachedNtpTime &&
      this.cachedFetchedAt &&
      now.getTime() - this.cachedFetchedAt.getTime() < this.cacheDurationMs
    ) {
      const driftMs = now.getTime() - this.cachedFetchedAt.getTime();
      const adjustedTime = new Date(this.cachedNtpTime.getTime() + driftMs);
      return adjustedTime;
    }

    /* get fresh time from ntp server */
    return new Promise((resolve) => {
      ntpClient.getNetworkTime(this.ntpHost, this.ntpPort, (err, ntpTime) => {
        if (err) {
          this.logger.warn(
            { err }, 
            `NTP server unreachable (${this.ntpHost}:${this.ntpPort}), falling back to system time.`,
            'NTP Service'
          );

          if (this.cachedNtpTime && this.cachedFetchedAt) {
            // Use adjusted cached NTP time if available
            const driftMs = now.getTime() - this.cachedFetchedAt.getTime();
            const adjustedTime = new Date(this.cachedNtpTime.getTime() + driftMs);
            return resolve(adjustedTime);
          }

          // use the system time if all else failed
          return resolve(now);
        }

        /** new time fetched, update */
        this.cachedNtpTime = ntpTime;
        this.cachedFetchedAt = new Date();
        resolve(ntpTime);
      });
    });
  }
}
