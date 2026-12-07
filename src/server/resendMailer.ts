import { Resend } from 'resend';

export interface AcknowledgementEmailParams {
  to: string;
  customerName: string;
  referenceId: string;
}

export type AcknowledgementEmailResult =
  | { sent: true; emailId: string }
  | { sent: false; error: string };

export interface EnquiryMailer {
  sendCustomerAcknowledgement(
    params: AcknowledgementEmailParams,
  ): Promise<AcknowledgementEmailResult>;
}

export const ACKNOWLEDGEMENT_SUBJECT = 'Thank you for contacting Ratan Impex';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildAcknowledgementEmailContent(params: {
  customerName: string;
  referenceId: string;
}): { subject: string; text: string; html: string } {
  const cleanName = params.customerName.trim() || 'Partner';
  const cleanRef = params.referenceId.trim();

  const text = [
    `Dear ${cleanName},`,
    '',
    'Thank you for your interest in Ratan Impex.',
    '',
    'We have received your trade enquiry and appreciate your interest in our products and brands.',
    '',
    'Our team will review your requirements and get back to you as soon as possible with relevant product information, pricing and distribution details.',
    '',
    `Your Enquiry Reference: ${cleanRef}`,
    '',
    'For immediate assistance:',
    '+91 80747 05165',
    '',
    'Warm regards,',
    'Team Ratan Impex',
    'Hyderabad, India',
    'customercare@ratanimpex.com',
  ].join('\n');

  const safeName = escapeHtml(cleanName);
  const safeRef = escapeHtml(cleanRef);

  const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(ACKNOWLEDGEMENT_SUBJECT)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#FAF7F2;font-family:Georgia,'Times New Roman',serif;color:#260B13;">
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#FAF7F2;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" cellpadding="0" cellspacing="0" width="600" style="max-width:600px;width:100%;background-color:#FFFFFF;border:1px solid #E7DDD1;border-radius:6px;overflow:hidden;">
            <tr>
              <td style="background-color:#260B13;padding:28px 32px;border-bottom:2px solid #C6A46A;">
                <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:24px;line-height:1.2;letter-spacing:0.06em;color:#F5EBDD;text-transform:uppercase;">
                  Ratan Impex Pvt. Ltd.
                </p>
                <p style="margin:6px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:0.16em;text-transform:uppercase;color:#C6A46A;">
                  Good Products. Good Partnerships.
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.65;color:#260B13;">
                <p style="margin:0 0 18px;">Dear ${safeName},</p>
                <p style="margin:0 0 16px;">Thank you for your interest in Ratan Impex.</p>
                <p style="margin:0 0 16px;">
                  We have received your trade enquiry and appreciate your interest in our products and brands.
                </p>
                <p style="margin:0 0 24px;">
                  Our team will review your requirements and get back to you as soon as possible with relevant product information, pricing and distribution details.
                </p>

                <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background-color:#FAF7F2;border:1px solid #E7DDD1;border-left:3px solid #C6A46A;border-radius:4px;margin:0 0 24px;">
                  <tr>
                    <td style="padding:16px 20px;">
                      <p style="margin:0 0 4px;font-family:Arial,Helvetica,sans-serif;font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#9C7B42;">
                        Your Enquiry Reference
                      </p>
                      <p style="margin:0;font-family:'Courier New',Courier,monospace;font-size:16px;font-weight:bold;color:#42121F;">
                        ${safeRef}
                      </p>
                    </td>
                  </tr>
                </table>

                <p style="margin:0 0 6px;font-size:14px;color:#42121F;font-weight:bold;">
                  For immediate assistance:
                </p>
                <p style="margin:0 0 24px;font-size:15px;color:#260B13;">
                  <a href="tel:+918074705165" style="color:#42121F;text-decoration:none;font-weight:bold;">+91 80747 05165</a>
                </p>

                <div style="border-top:1px solid #E7DDD1;padding-top:20px;font-size:14px;line-height:1.6;color:#260B13;">
                  <p style="margin:0;">Warm regards,</p>
                  <p style="margin:4px 0 0;font-weight:bold;color:#42121F;">Team Ratan Impex</p>
                  <p style="margin:2px 0 0;color:#5E4B51;">Hyderabad, India</p>
                  <p style="margin:2px 0 0;">
                    <a href="mailto:customercare@ratanimpex.com" style="color:#42121F;text-decoration:underline;">customercare@ratanimpex.com</a>
                  </p>
                </div>
              </td>
            </tr>
            <tr>
              <td style="background-color:#FAF7F2;padding:16px 32px;border-top:1px solid #E7DDD1;font-family:Arial,Helvetica,sans-serif;font-size:11px;color:#6E5A60;">
                5-5-1045/1, Flat No.203, 2nd Floor, Goshamahal, Hyderabad 500012, India
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return {
    subject: ACKNOWLEDGEMENT_SUBJECT,
    text,
    html,
  };
}

export function createResendEnquiryMailer(): EnquiryMailer {
  return {
    async sendCustomerAcknowledgement(
      params: AcknowledgementEmailParams,
    ): Promise<AcknowledgementEmailResult> {
      const apiKey = process.env.RESEND_API_KEY?.trim() || '';
      if (!apiKey) {
        return {
          sent: false,
          error: 'Resend API key is not configured on the server.',
        };
      }

      const fromAddress =
        process.env.RESEND_FROM_EMAIL?.trim() || 'Ratan Impex <onboarding@resend.dev>';

      try {
        const resend = new Resend(apiKey);
        const content = buildAcknowledgementEmailContent({
          customerName: params.customerName,
          referenceId: params.referenceId,
        });

        const { data, error } = await resend.emails.send({
          from: fromAddress,
          to: [params.to],
          replyTo: 'customercare@ratanimpex.com',
          subject: content.subject,
          text: content.text,
          html: content.html,
        });

        if (error) {
          return {
            sent: false,
            error: error.message || 'Email provider rejected acknowledgement request.',
          };
        }

        return {
          sent: true,
          emailId: data?.id || 'sent',
        };
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Unexpected email delivery failure.';
        return {
          sent: false,
          error: message,
        };
      }
    },
  };
}
