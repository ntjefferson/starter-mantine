import sgMail from '@sendgrid/mail';
import sanitizeHtml from 'sanitize-html';
import { SENDGRID_API_KEY } from 'src/config/constants';

type SendEmailInput = {
  to: string
  subject: string
  text: string
  html?: string
};

class SendGridHelper {
  private isInitialized: boolean = false;
  private readonly fromAddress: string = 'noreply@quesh.me';

  async init(): Promise<void> {
    if (!this.isInitialized) {
      sgMail.setApiKey(SENDGRID_API_KEY);
      this.isInitialized = true;
    }
  }

  async sendEmail({ to, subject, text, html }: SendEmailInput): Promise<void> {
    await this.init();
    const msg = {
      to,
      from: this.fromAddress,
      subject,
      text,
      html
    };
    await sgMail.send(msg);
  }

  async sendQuestionAnswerEmail(input: {
    to: string
    type: 'question' | 'answer'
    fromDisplayName: string
    fromUsername: string
    fromAvatarUrl?: string | null
    responseText: string
    category: string
    isPriority?: boolean
  }): Promise<void> {
    const {
      to,
      type,
      fromUsername,
      fromDisplayName,
      fromAvatarUrl,
      responseText,
      category,
      isPriority = false
    } = input;

    /** Sanitize inputs */
    const sanitizeDisplayName = sanitizeHtml(fromDisplayName);
    const sanitizeResponseText = sanitizeHtml(responseText);

    const emailType =
      type === 'question'
        ? isPriority
          ? 'Priority Question'
          : 'Question'
        : 'Answer';
    const subject = `Quesh.me - New ${emailType} from ${fromUsername} - ${category}`;
    const text = `You have a new ${emailType} from ${fromUsername}.`;
    const preheader = `${sanitizeDisplayName} (${fromUsername}) sent you a new ${emailType.toLowerCase()} on Quesh.me.`;

    const avatarHtml =
      fromAvatarUrl != null
        ? `<img src="${fromAvatarUrl}" alt="Profile Picture" class="profile-img" />`
        : `<div class="profile-fallback">${fromUsername[0].toUpperCase()}</div>`;

    const html = `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
    <title>New ${emailType}</title>
    <style>
      body {
        background-color: #f9f9f9;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
        margin: 0;
        padding: 0;
      }
      .container {
        max-width: 600px;
        margin: 0 auto;
        background: #ffffff;
        padding: 20px;
        border-radius: 8px;
      }
      .header {
        border-bottom: 1px solid #e0e0e0;
        padding-bottom: 12px;
        margin-bottom: 16px;
      }
      .header h2 {
        margin: 0;
        color: #333;
        font-size: 20px;
      }
      .profile {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-bottom: 20px;
      }
      .profile-img {
        width: 48px;
        height: 48px;
        border-radius: 50%;
        object-fit: cover;
      }
      .profile-info {
        display: block;
        margin-left: 12px;
      }
      .display-name {
        font-weight: bold;
        color: #333;
        font-size: 16px;
      }
      .username {
        color: #888;
        font-size: 14px;
      }
      .profile-fallback {
        width: 48px;
        height: 48px;
        border-radius: 50%;
        background-color: #34D399; /* Tailwind green-400 */
        color: #ffffff;
        font-weight: bold;
        font-size: 18px;
        line-height: 48px;
        text-align: center;
        font-family: Arial, sans-serif;
      }
      .message {
        font-size: 16px;
        color: #444;
        line-height: 1.5;
        white-space: pre-line;
      }
      .footer {
        margin-top: 30px;
        font-size: 12px;
        color: #999;
        text-align: center;
        border-top: 1px solid #eee;
        padding-top: 12px;
      }
    </style>
  </head>
  <body>
    <div style="display: none; max-height: 0px; overflow: hidden; font-size: 1px; color: #ffffff; line-height: 1px; opacity: 0;">
    ${preheader}
  </div>
    <div class="container">
      <div class="header">
        <h2>New ${emailType}</h2>
      </div>
      <div class="profile">
        ${avatarHtml}
        <div class="profile-info">
          <div class="display-name">${sanitizeDisplayName}</div>
          <div class="username">${fromUsername}</div>
        </div>
      </div>
      <div class="message">
        ${sanitizeResponseText}
      </div>
      <div class="footer">
        Visit <a href="https://quesh.me/user/questions">quesh.me/user/questions</a> to view or reply.
      </div>
    </div>
  </body>
  </html>
  `;

    await this.init();
    const msg = {
      to,
      from: this.fromAddress,
      subject,
      text,
      html
    };
    await sgMail.send(msg);
  }
}

export const sendGridHelper = new SendGridHelper();
