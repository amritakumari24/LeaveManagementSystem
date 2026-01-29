const nodemailer = require('nodemailer');

// Email configuration
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: process.env.EMAIL_PORT || 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

// Verify email configuration
const verifyEmailConfig = async () => {
  try {
    await transporter.verify();
    console.log('✅ Email service is ready');
    return true;
  } catch (error) {
    console.warn('⚠️  Email service not configured:', error.message);
    return false;
  }
};

// Send email helper
const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const mailOptions = {
      from: `"Leave Management System" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
      text
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email send error:', error);
    return { success: false, error: error.message };
  }
};

// Email templates
const emailTemplates = {
  leaveRequestSubmitted: (userName, requestId, subjects, startDate, endDate) => ({
    subject: 'Leave Request Submitted Successfully',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Leave Request Submitted</h2>
        <p>Dear ${userName},</p>
        <p>Your leave request has been submitted successfully.</p>
        <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Request ID:</strong> ${requestId}</p>
          <p><strong>Duration:</strong> ${startDate} to ${endDate}</p>
          <p><strong>Subjects to be tested:</strong> ${subjects.join(', ')}</p>
        </div>
        <p>You can now take the test to complete your leave request.</p>
        <a href="${process.env.FRONTEND_URL}/student/my-leaves" 
           style="background-color: #2563eb; color: white; padding: 12px 24px; 
                  text-decoration: none; border-radius: 4px; display: inline-block; margin: 10px 0;">
          View My Leaves
        </a>
        <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">
          This is an automated email. Please do not reply.
        </p>
      </div>
    `,
    text: `Leave Request Submitted\n\nDear ${userName},\n\nYour leave request #${requestId} has been submitted for ${startDate} to ${endDate}.\nSubjects: ${subjects.join(', ')}\n\nPlease take the test to complete your request.`
  }),

  testCompleted: (userName, requestId, score, status) => ({
    subject: `Test ${status} - Score: ${score}%`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: ${status === 'PASS' ? '#10b981' : '#ef4444'};">
          Test ${status}
        </h2>
        <p>Dear ${userName},</p>
        <p>You have completed the test for leave request #${requestId}.</p>
        <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p style="font-size: 24px; font-weight: bold; color: ${status === 'PASS' ? '#10b981' : '#ef4444'};">
            ${score}%
          </p>
          <p><strong>Status:</strong> ${status}</p>
          <p>${status === 'PASS' ? 'Your leave request will now be reviewed by the admin.' : 'You may retry the test after 24 hours.'}</p>
        </div>
        <a href="${process.env.FRONTEND_URL}/student/test-result/${requestId}" 
           style="background-color: #2563eb; color: white; padding: 12px 24px; 
                  text-decoration: none; border-radius: 4px; display: inline-block; margin: 10px 0;">
          View Detailed Results
        </a>
        <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">
          This is an automated email. Please do not reply.
        </p>
      </div>
    `,
    text: `Test ${status}\n\nDear ${userName},\n\nYou scored ${score}% on your test for request #${requestId}.\nStatus: ${status}\n\nView results at: ${process.env.FRONTEND_URL}/student/test-result/${requestId}`
  }),

  leaveApproved: (userName, requestId, startDate, endDate, adminRemarks) => ({
    subject: '✅ Leave Request Approved',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #10b981;">Leave Request Approved</h2>
        <p>Dear ${userName},</p>
        <p>Great news! Your leave request has been approved.</p>
        <div style="background-color: #f0fdf4; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #10b981;">
          <p><strong>Request ID:</strong> ${requestId}</p>
          <p><strong>Leave Duration:</strong> ${startDate} to ${endDate}</p>
          ${adminRemarks ? `<p><strong>Admin Remarks:</strong> ${adminRemarks}</p>` : ''}
        </div>
        <p>Enjoy your leave and make sure to catch up on missed topics!</p>
        <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">
          This is an automated email. Please do not reply.
        </p>
      </div>
    `,
    text: `Leave Request Approved\n\nDear ${userName},\n\nYour leave request #${requestId} (${startDate} to ${endDate}) has been approved.\n${adminRemarks ? `Admin remarks: ${adminRemarks}` : ''}`
  }),

  leaveRejected: (userName, requestId, adminRemarks) => ({
    subject: '❌ Leave Request Rejected',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #ef4444;">Leave Request Rejected</h2>
        <p>Dear ${userName},</p>
        <p>Your leave request #${requestId} has been rejected.</p>
        <div style="background-color: #fef2f2; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #ef4444;">
          <p><strong>Reason:</strong></p>
          <p>${adminRemarks || 'No specific reason provided'}</p>
        </div>
        <p>You may submit a new request if needed.</p>
        <a href="${process.env.FRONTEND_URL}/student/leave-request" 
           style="background-color: #2563eb; color: white; padding: 12px 24px; 
                  text-decoration: none; border-radius: 4px; display: inline-block; margin: 10px 0;">
          Submit New Request
        </a>
        <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">
          This is an automated email. Please do not reply.
        </p>
      </div>
    `,
    text: `Leave Request Rejected\n\nDear ${userName},\n\nYour leave request #${requestId} has been rejected.\nReason: ${adminRemarks || 'No specific reason provided'}`
  }),

  passwordReset: (userName, resetToken) => ({
    subject: 'Password Reset Request',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Password Reset Request</h2>
        <p>Dear ${userName},</p>
        <p>We received a request to reset your password. Click the button below to create a new password:</p>
        <a href="${process.env.FRONTEND_URL}/reset-password?token=${resetToken}" 
           style="background-color: #2563eb; color: white; padding: 12px 24px; 
                  text-decoration: none; border-radius: 4px; display: inline-block; margin: 20px 0;">
          Reset Password
        </a>
        <p>This link will expire in 1 hour.</p>
        <p>If you didn't request this, please ignore this email.</p>
        <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">
          This is an automated email. Please do not reply.
        </p>
      </div>
    `,
    text: `Password Reset Request\n\nDear ${userName},\n\nReset your password at: ${process.env.FRONTEND_URL}/reset-password?token=${resetToken}\n\nThis link expires in 1 hour.`
  }),

  welcomeEmail: (userName, email) => ({
    subject: 'Welcome to Leave Management System',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Welcome to Leave Management System!</h2>
        <p>Dear ${userName},</p>
        <p>Your account has been created successfully.</p>
        <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Email:</strong> ${email}</p>
        </div>
        <p>You can now:</p>
        <ul style="line-height: 1.8;">
          <li>Submit leave requests</li>
          <li>Take subject-based tests</li>
          <li>Track your leave history</li>
          <li>View test results and scores</li>
        </ul>
        <a href="${process.env.FRONTEND_URL}/login" 
           style="background-color: #2563eb; color: white; padding: 12px 24px; 
                  text-decoration: none; border-radius: 4px; display: inline-block; margin: 10px 0;">
          Login Now
        </a>
        <p style="color: #6b7280; font-size: 14px; margin-top: 30px;">
          This is an automated email. Please do not reply.
        </p>
      </div>
    `,
    text: `Welcome to Leave Management System!\n\nDear ${userName},\n\nYour account (${email}) has been created successfully.\n\nLogin at: ${process.env.FRONTEND_URL}/login`
  })
};

// Notification functions
const notifications = {
  sendLeaveRequestSubmitted: async (userEmail, userName, requestId, subjects, startDate, endDate) => {
    const template = emailTemplates.leaveRequestSubmitted(userName, requestId, subjects, startDate, endDate);
    return await sendEmail({ to: userEmail, ...template });
  },

  sendTestCompleted: async (userEmail, userName, requestId, score, status) => {
    const template = emailTemplates.testCompleted(userName, requestId, score, status);
    return await sendEmail({ to: userEmail, ...template });
  },

  sendLeaveApproved: async (userEmail, userName, requestId, startDate, endDate, adminRemarks) => {
    const template = emailTemplates.leaveApproved(userName, requestId, startDate, endDate, adminRemarks);
    return await sendEmail({ to: userEmail, ...template });
  },

  sendLeaveRejected: async (userEmail, userName, requestId, adminRemarks) => {
    const template = emailTemplates.leaveRejected(userName, requestId, adminRemarks);
    return await sendEmail({ to: userEmail, ...template });
  },

  sendPasswordReset: async (userEmail, userName, resetToken) => {
    const template = emailTemplates.passwordReset(userName, resetToken);
    return await sendEmail({ to: userEmail, ...template });
  },

  sendWelcomeEmail: async (userEmail, userName) => {
    const template = emailTemplates.welcomeEmail(userName, userEmail);
    return await sendEmail({ to: userEmail, ...template });
  }
};

module.exports = {
  verifyEmailConfig,
  notifications
};
