// Email notification service for Electron backend
const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = null;
    // In production, initialize here or lazily
  }

  // Configure email transporter
  getTransporter() {
    if (this.transporter) return this.transporter;

    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT || 587),
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER || 'your-email@example.com',
        pass: process.env.SMTP_PASS || 'your-app-password'
      }
    });
    return this.transporter;
  }

  /**
   * Send notification email
   * @param {Object} options
   */
  async sendNotificationEmail({ to, subject, text, html }) {
    if (!to) {
      throw new Error('Recipient email is required');
    }

    const transporter = this.getTransporter();

    const mailOptions = {
      from: `"HosePro Notifications" <${process.env.SMTP_USER || 'noreply@hosepro.com'}>`,
      to,
      subject,
      text,
      html: html || `<div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2 style="color: #667eea;">HosePro Notification</h2>
        <p>${text.replace(/\n/g, '<br>')}</p>
        <hr style="margin: 20px 0; border: none; border-top: 1px solid #ddd;">
        <p style="color: #666; font-size: 12px;">
          This is an automated notification from HosePro. Please do not reply to this email.
        </p>
      </div>`
    };

    try {
      const info = await transporter.sendMail(mailOptions);
      console.log('Email sent successfully:', info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error('Failed to send email:', error);
      throw error;
    }
  }

  /**
   * Send approval notification
   */
  async sendApprovalEmail(designer, hoseData) {
    const subject = `✅ Hose "${hoseData.partNumber}" Approved`;
    const text = `Hello ${designer.name},

Your hose configuration "${hoseData.partNumber}" has been approved!

The hose has been added to the Hose Library and is now available for use.

Hose Details:
- Part Number: ${hoseData.partNumber}
- Type: ${hoseData.hoseType} ${hoseData.hoseDashSize}
- Length: ${hoseData.lengthMm} mm
- Approved by: ${hoseData.approverName}
- Date: ${new Date(hoseData.approvedAt).toLocaleString()}

${hoseData.approvalNote ? `Reviewer Note: ${hoseData.approvalNote}` : ''}

Best regards,
HosePro Team`;

    return this.sendNotificationEmail({
      to: designer.email,
      subject,
      text
    });
  }

  /**
   * Send rejection notification
   */
  async sendRejectionEmail(designer, hoseData) {
    const subject = `❌ Hose "${hoseData.partNumber}" Rejected`;
    const text = `Hello ${designer.name},

Your hose configuration "${hoseData.partNumber}" has been rejected.

Rejection Reason:
${hoseData.rejectionNote || 'No reason provided'}

You can edit and resubmit the hose from the Reports section.

Hose Details:
- Part Number: ${hoseData.partNumber}
- Type: ${hoseData.hoseType} ${hoseData.hoseDashSize}
- Rejected by: ${hoseData.reviewerName}
- Date: ${new Date(hoseData.rejectedAt).toLocaleString()}
- Rejection Count: ${hoseData.rejectionCount}

Please review the feedback and make necessary corrections before resubmitting.

Best regards,
HosePro Team`;

    return this.sendNotificationEmail({
      to: designer.email,
      subject,
      text
    });
  }
}

module.exports = EmailService;
