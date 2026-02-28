const nodemailer = require('nodemailer');
const crypto = require('crypto');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp-relay.brevo.com',
  port: parseInt(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

transporter.verify((error) => {
  if (error) {
    console.error('❌ SMTP connection error:', error.message);
  } else {
    console.log('✅ SMTP server ready');
  }
});

const generateVerificationCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

const generateResetToken = () => {
  return crypto.randomBytes(32).toString('hex');
};

const getBaseTemplate = (content) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f4f4f5;">
  <div style="max-width: 600px; margin: 0 auto; padding: 40px 20px;">
    <div style="background-color: white; border-radius: 16px; padding: 40px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
      <div style="text-align: center; margin-bottom: 32px;">
        <div style="display: inline-block; background: linear-gradient(135deg, #3b82f6, #1d4ed8); width: 48px; height: 48px; border-radius: 12px; line-height: 48px;">
          <span style="color: white; font-weight: bold; font-size: 24px;">M</span>
        </div>
        <h1 style="margin: 16px 0 0 0; color: #111827; font-size: 24px;">MathLab</h1>
      </div>
      ${content}
    </div>
    <p style="color: #9ca3af; font-size: 12px; text-align: center; margin-top: 24px;">
      © ${new Date().getFullYear()} MathLab. All rights reserved.
    </p>
  </div>
</body>
</html>
`;

const getVerificationEmailTemplate = (name, code) => {
  const content = `
    <h2 style="color: #111827; font-size: 20px; margin-bottom: 16px; text-align: center;">
      Verify your email address
    </h2>
    <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin-bottom: 24px;">
      Hi <strong>${name}</strong>,
    </p>
    <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin-bottom: 32px;">
      Welcome to MathLab! Use the verification code below to complete your registration:
    </p>
    <div style="background-color: #f3f4f6; border-radius: 12px; padding: 24px; text-align: center; margin-bottom: 32px;">
      <span style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #3b82f6;">
        ${code}
      </span>
    </div>
    <p style="color: #6b7280; font-size: 14px; text-align: center; margin-bottom: 24px;">
      This code will expire in <strong>10 minutes</strong>.
    </p>
    <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 32px 0;">
    <p style="color: #9ca3af; font-size: 12px; text-align: center; margin: 0;">
      If you didn't create an account on MathLab, you can safely ignore this email.
    </p>
  `;

  return {
    subject: `${code} - Your MathLab Verification Code`,
    html: getBaseTemplate(content),
    text: `Hi ${name}, Welcome to MathLab! Your verification code is: ${code}. This code will expire in 10 minutes.`,
  };
};

const getPasswordResetTemplate = (name, resetUrl) => {
  const content = `
    <h2 style="color: #111827; font-size: 20px; margin-bottom: 16px; text-align: center;">
      Reset your password
    </h2>
    <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin-bottom: 24px;">
      Hi <strong>${name}</strong>,
    </p>
    <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin-bottom: 32px;">
      You requested to reset your password. Click the button below to create a new password:
    </p>
    <div style="text-align: center; margin-bottom: 32px;">
      <a href="${resetUrl}" style="display: inline-block; background: linear-gradient(135deg, #3b82f6, #1d4ed8); color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 16px;">
        Reset Password
      </a>
    </div>
    <p style="color: #6b7280; font-size: 14px; text-align: center; margin-bottom: 24px;">
      This link will expire in <strong>1 hour</strong>.
    </p>
    <p style="color: #9ca3af; font-size: 12px; text-align: center;">
      If you can't click the button, copy and paste this URL into your browser:<br>
      <span style="color: #3b82f6; word-break: break-all;">${resetUrl}</span>
    </p>
    <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 32px 0;">
    <p style="color: #9ca3af; font-size: 12px; text-align: center; margin: 0;">
      If you didn't request a password reset, you can safely ignore this email.
    </p>
  `;

  return {
    subject: 'Reset your MathLab password',
    html: getBaseTemplate(content),
    text: `Hi ${name}, You requested to reset your password. Visit this link to reset it: ${resetUrl}. This link will expire in 1 hour.`,
  };
};

const getEmailChangeTemplate = (name, code) => {
  const content = `
    <h2 style="color: #111827; font-size: 20px; margin-bottom: 16px; text-align: center;">
      Verify your new email address
    </h2>
    <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin-bottom: 24px;">
      Hi <strong>${name}</strong>,
    </p>
    <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin-bottom: 32px;">
      You requested to change your email address. Use the verification code below to confirm:
    </p>
    <div style="background-color: #f3f4f6; border-radius: 12px; padding: 24px; text-align: center; margin-bottom: 32px;">
      <span style="font-size: 36px; font-weight: bold; letter-spacing: 8px; color: #3b82f6;">
        ${code}
      </span>
    </div>
    <p style="color: #6b7280; font-size: 14px; text-align: center; margin-bottom: 24px;">
      This code will expire in <strong>1 hour</strong>.
    </p>
    <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 32px 0;">
    <p style="color: #9ca3af; font-size: 12px; text-align: center; margin: 0;">
      If you didn't request this change, please secure your account immediately.
    </p>
  `;

  return {
    subject: `${code} - Verify your new email address`,
    html: getBaseTemplate(content),
    text: `Hi ${name}, You requested to change your email address. Your verification code is: ${code}. This code will expire in 1 hour.`,
  };
};

const getLessonVerificationTemplate = (name, lessonTitle, status, rejectionReason) => {
  const isApproved = status === 'approved';
  
  const content = `
    <h2 style="color: #111827; font-size: 20px; margin-bottom: 16px; text-align: center;">
      Lesson ${isApproved ? 'Approved' : 'Rejected'}
    </h2>
    <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin-bottom: 24px;">
      Hi <strong>${name}</strong>,
    </p>
    <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin-bottom: 32px;">
      Your lesson "<strong>${lessonTitle}</strong>" has been ${isApproved ? 'approved' : 'rejected'} by our administrators.
    </p>
    ${isApproved ? `
      <div style="background-color: #d1fae5; border-radius: 12px; padding: 24px; text-align: center; margin-bottom: 32px; border: 2px solid #10b981;">
        <p style="color: #065f46; font-size: 18px; font-weight: bold; margin: 0;">
          ✓ Your lesson is now verified!
        </p>
        <p style="color: #047857; font-size: 14px; margin: 12px 0 0 0;">
          You can now publish it and share with students.
        </p>
      </div>
    ` : `
      <div style="background-color: #fee2e2; border-radius: 12px; padding: 24px; margin-bottom: 32px; border: 2px solid #ef4444;">
        <p style="color: #991b1b; font-size: 16px; font-weight: bold; margin: 0 0 12px 0;">
          Rejection Reason:
        </p>
        <p style="color: #7f1d1d; font-size: 14px; line-height: 1.6; margin: 0;">
          ${rejectionReason || 'The lesson does not meet our quality standards. Please review and resubmit.'}
        </p>
      </div>
      <p style="color: #4b5563; font-size: 14px; line-height: 1.6; margin-bottom: 24px;">
        You can edit your lesson and submit it again for verification.
      </p>
    `}
    <div style="text-align: center; margin-bottom: 32px;">
      <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/dashboard" style="display: inline-block; background: linear-gradient(135deg, #3b82f6, #1d4ed8); color: white; padding: 14px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 16px;">
        Go to Dashboard
      </a>
    </div>
    <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 32px 0;">
    <p style="color: #9ca3af; font-size: 12px; text-align: center; margin: 0;">
      If you have any questions, please contact our support team.
    </p>
  `;

  return {
    subject: `Lesson ${isApproved ? 'Approved' : 'Rejected'}: ${lessonTitle}`,
    html: getBaseTemplate(content),
    text: `Hi ${name}, Your lesson "${lessonTitle}" has been ${status}. ${!isApproved && rejectionReason ? `Reason: ${rejectionReason}` : ''}`,
  };
};

const sendVerificationEmail = async (email, name, code) => {
  const template = getVerificationEmailTemplate(name, code);
  const mailOptions = {
    from: `"MathLab" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
    to: email,
    subject: template.subject,
    html: template.html,
    text: template.text,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('📧 Verification email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending email:', error.message);
    throw new Error('Failed to send verification email');
  }
};

const sendPasswordResetEmail = async (email, name, resetUrl) => {
  const template = getPasswordResetTemplate(name, resetUrl);
  const mailOptions = {
    from: `"MathLab" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
    to: email,
    subject: template.subject,
    html: template.html,
    text: template.text,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('📧 Password reset email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending email:', error.message);
    throw new Error('Failed to send password reset email');
  }
};

const sendEmailChangeVerification = async (email, name, code) => {
  const template = getEmailChangeTemplate(name, code);
  const mailOptions = {
    from: `"MathLab" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
    to: email,
    subject: template.subject,
    html: template.html,
    text: template.text,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('📧 Email change verification sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending email:', error.message);
    throw new Error('Failed to send email change verification');
  }
};

const sendLessonVerificationEmail = async (email, name, lessonTitle, status, rejectionReason = '') => {
  const template = getLessonVerificationTemplate(name, lessonTitle, status, rejectionReason);
  const mailOptions = {
    from: `"MathLab" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
    to: email,
    subject: template.subject,
    html: template.html,
    text: template.text,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('📧 Lesson verification email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending email:', error.message);
    throw new Error('Failed to send lesson verification email');
  }
};

module.exports = {
  transporter,
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendEmailChangeVerification,
  sendLessonVerificationEmail,
  generateVerificationCode,
  generateResetToken,
};