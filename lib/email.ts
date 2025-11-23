import { Resend } from "resend"

// Lazy initialization to avoid build-time errors when RESEND_API_KEY is not set
let resend: Resend | null = null

function getResendClient() {
  if (!resend) {
    const apiKey = process.env.RESEND_API_KEY
    if (!apiKey) {
      throw new Error("RESEND_API_KEY environment variable is not set")
    }
    resend = new Resend(apiKey)
  }
  return resend
}

interface SendInvitationEmailParams {
  email: string
  token: string
  inviterName: string
  role: string
  message?: string
}

/**
 * Send invitation email to user
 * @param params Email parameters
 * @returns Resend response
 */
export async function sendInvitationEmail({
  email,
  token,
  inviterName,
  role,
  message,
}: SendInvitationEmailParams) {
  const invitationUrl = `${process.env.NEXT_PUBLIC_APP_URL}/auth/accept-invitation?token=${token}`
  const fromEmail = process.env.EMAIL_FROM || "noreply@crocova.com"

  try {
    const response = await getResendClient().emails.send({
      from: fromEmail,
      to: email,
      subject: "You've been invited to Crocova",
      html: `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Invitation to Crocova</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background-color: #f9fafb;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f9fafb; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #a800b7 0%, #8a0194 100%); padding: 40px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: bold;">Crocova</h1>
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="padding: 40px;">
              <h2 style="margin: 0 0 16px 0; color: #111827; font-size: 24px; font-weight: bold;">You've been invited!</h2>

              <p style="margin: 0 0 24px 0; color: #4b5563; font-size: 16px; line-height: 1.5;">
                <strong>${inviterName}</strong> has invited you to join <strong>Crocova</strong> as a <strong>${role}</strong>.
              </p>

              ${
                message
                  ? `
                <div style="background-color: #f3e8ff; border-left: 4px solid #a800b7; padding: 16px; margin-bottom: 24px; border-radius: 4px;">
                  <p style="margin: 0; color: #4b5563; font-size: 14px; line-height: 1.5;">"${message}"</p>
                </div>
              `
                  : ""
              }

              <p style="margin: 0 0 32px 0; color: #4b5563; font-size: 16px; line-height: 1.5;">
                Click the button below to accept your invitation and sign in:
              </p>

              <!-- CTA Button -->
              <table cellpadding="0" cellspacing="0" style="margin: 0 auto;">
                <tr>
                  <td style="background-color: #a800b7; border-radius: 8px;">
                    <a href="${invitationUrl}" style="display: inline-block; padding: 16px 32px; color: #ffffff; text-decoration: none; font-size: 16px; font-weight: 600;">
                      Accept Invitation
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin: 32px 0 0 0; color: #9ca3af; font-size: 14px; line-height: 1.5;">
                This invitation will expire in <strong>7 days</strong>.
              </p>

              <p style="margin: 16px 0 0 0; color: #9ca3af; font-size: 14px; line-height: 1.5;">
                If the button doesn't work, copy and paste this link into your browser:
                <br />
                <a href="${invitationUrl}" style="color: #a800b7; word-break: break-all;">${invitationUrl}</a>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 24px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0; color: #9ca3af; font-size: 12px;">
                If you didn't expect this invitation, you can safely ignore this email.
              </p>
              <p style="margin: 8px 0 0 0; color: #9ca3af; font-size: 12px;">
                © ${new Date().getFullYear()} Crocova. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
      `,
      text: `
You've been invited to Crocova!

${inviterName} has invited you to join Crocova as a ${role}.

${message ? `Message from ${inviterName}: "${message}"\n\n` : ""}Accept your invitation here: ${invitationUrl}

This invitation will expire in 7 days.

If you didn't expect this invitation, you can safely ignore this email.

© ${new Date().getFullYear()} Crocova. All rights reserved.
      `,
    })

    return { success: true, data: response }
  } catch (error) {
    console.error("Failed to send invitation email:", error)
    return { success: false, error }
  }
}

/**
 * Send welcome email after user accepts invitation
 * @param email User email
 * @param name User name
 */
export async function sendWelcomeEmail(email: string, name: string) {
  const fromEmail = process.env.EMAIL_FROM || "noreply@crocova.com"
  const dashboardUrl = `${process.env.NEXT_PUBLIC_APP_URL}/dashboard`

  try {
    const response = await getResendClient().emails.send({
      from: fromEmail,
      to: email,
      subject: "Welcome to Crocova!",
      html: `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome to Crocova</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background-color: #f9fafb;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f9fafb; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          <tr>
            <td style="background: linear-gradient(135deg, #a800b7 0%, #8a0194 100%); padding: 40px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: bold;">Welcome to Crocova!</h1>
            </td>
          </tr>

          <tr>
            <td style="padding: 40px;">
              <p style="margin: 0 0 16px 0; color: #111827; font-size: 18px;">Hi ${name},</p>

              <p style="margin: 0 0 24px 0; color: #4b5563; font-size: 16px; line-height: 1.5;">
                Welcome to Crocova! Your account has been successfully created.
              </p>

              <table cellpadding="0" cellspacing="0" style="margin: 0 auto;">
                <tr>
                  <td style="background-color: #a800b7; border-radius: 8px;">
                    <a href="${dashboardUrl}" style="display: inline-block; padding: 16px 32px; color: #ffffff; text-decoration: none; font-size: 16px; font-weight: 600;">
                      Go to Dashboard
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td style="background-color: #f9fafb; padding: 24px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0; color: #9ca3af; font-size: 12px;">
                © ${new Date().getFullYear()} Crocova. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
      `,
      text: `
Welcome to Crocova!

Hi ${name},

Welcome to Crocova! Your account has been successfully created.

Visit your dashboard: ${dashboardUrl}

© ${new Date().getFullYear()} Crocova. All rights reserved.
      `,
    })

    return { success: true, data: response }
  } catch (error) {
    console.error("Failed to send welcome email:", error)
    return { success: false, error }
  }
}
