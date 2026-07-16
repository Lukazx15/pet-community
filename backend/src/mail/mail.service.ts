import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';

export interface PetConfirmationPayload {
  petName: string;
  petType: string;
  ownerName: string;
  zone: string;
  phone: string;
  description?: string | null;
  imageUrl?: string | null;
  locationUrl?: string | null;
  detailUrl: string;
}

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly resend: Resend | null;
  private readonly from: string;
  private readonly frontendUrl: string;

  constructor(private readonly config: ConfigService) {
    const apiKey = this.config.get<string>('RESEND_API_KEY');
    this.from =
      this.config.get<string>('EMAIL_FROM') ??
      'MINI HOUSE <onboarding@resend.dev>';
    this.frontendUrl =
      this.config.get<string>('FRONTEND_URL') ?? 'http://localhost:5173';
    this.resend = apiKey ? new Resend(apiKey) : null;

    if (!apiKey) {
      this.logger.warn(
        'RESEND_API_KEY is not set — emails will be logged only',
      );
    }
  }

  getFrontendUrl(): string {
    return this.frontendUrl.replace(/\/$/, '');
  }

  async sendVerificationEmail(to: string, token: string): Promise<void> {
    const verifyUrl = `${this.getFrontendUrl()}/verify-email?token=${encodeURIComponent(token)}`;
    const subject = 'ยืนยันอีเมลบัญชี MINI HOUSE';
    const html = `
      <div style="font-family: sans-serif; line-height: 1.6; color: #111;">
        <h2>ยืนยันอีเมลของคุณ</h2>
        <p>ขอบคุณที่สมัครสมาชิก MINI HOUSE คลิกลิงก์ด้านล่างเพื่อยืนยันอีเมล:</p>
        <p><a href="${verifyUrl}" style="display:inline-block;padding:12px 20px;background:#E60023;color:#fff;text-decoration:none;border-radius:999px;font-weight:bold;">ยืนยันอีเมล</a></p>
        <p>หรือคัดลอกลิงก์นี้:<br/><a href="${verifyUrl}">${verifyUrl}</a></p>
        <p style="color:#767676;font-size:13px;">ลิงก์หมดอายุใน 24 ชั่วโมง หากคุณไม่ได้สมัครบัญชีนี้ สามารถเพิกเฉยอีเมลนี้ได้</p>
      </div>
    `;

    await this.send({ to, subject, html });
  }

  async sendPetConfirmationEmail(
    to: string,
    pet: PetConfirmationPayload,
  ): Promise<void> {
    const subject = `ลงทะเบียนสัตว์เลี้ยงสำเร็จ: ${pet.petName}`;
    const imageBlock = pet.imageUrl
      ? `<p><img src="${pet.imageUrl}" alt="${pet.petName}" style="max-width:280px;border-radius:12px;" /></p>`
      : '';
    const locationBlock = pet.locationUrl
      ? `<p><strong>ตำแหน่ง:</strong> <a href="${pet.locationUrl}">${pet.locationUrl}</a></p>`
      : '';
    const descriptionBlock = pet.description
      ? `<p><strong>รายละเอียด:</strong> ${pet.description}</p>`
      : '';

    const html = `
      <div style="font-family: sans-serif; line-height: 1.6; color: #111;">
        <h2>ลงทะเบียนสัตว์เลี้ยงสำเร็จ</h2>
        <p>ข้อมูลสัตว์เลี้ยงของคุณถูกบันทึกใน MINI HOUSE แล้ว</p>
        ${imageBlock}
        <p><strong>ชื่อ:</strong> ${pet.petName}</p>
        <p><strong>ประเภท:</strong> ${pet.petType}</p>
        <p><strong>เจ้าของ:</strong> ${pet.ownerName}</p>
        <p><strong>โซน:</strong> ${pet.zone}</p>
        <p><strong>โทร:</strong> ${pet.phone}</p>
        ${descriptionBlock}
        ${locationBlock}
        <p><a href="${pet.detailUrl}" style="display:inline-block;padding:12px 20px;background:#E60023;color:#fff;text-decoration:none;border-radius:999px;font-weight:bold;">ดูรายละเอียด</a></p>
      </div>
    `;

    await this.send({ to, subject, html });
  }

  private async send(params: {
    to: string;
    subject: string;
    html: string;
  }): Promise<void> {
    if (!this.resend) {
      this.logger.log(`[mail:dev] to=${params.to} subject=${params.subject}`);
      return;
    }

    const { error } = await this.resend.emails.send({
      from: this.from,
      to: params.to,
      subject: params.subject,
      html: params.html,
    });

    if (error) {
      throw new Error(error.message || 'Failed to send email');
    }
  }
}
