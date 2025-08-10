const nodemailer = require('nodemailer');

// Email configuration (in production, use environment variables)
const emailConfig = {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || 587,
    secure: false, // true for 465, false for other ports
    auth: {
        user: process.env.SMTP_USER || 'your-email@gmail.com',
        pass: process.env.SMTP_PASS || 'your-app-password'
    }
};

// Create transporter
const transporter = nodemailer.createTransporter(emailConfig);

/**
 * Send email notification
 * @param {string} to - Recipient email
 * @param {string} subject - Email subject
 * @param {string} text - Email body text
 * @param {string} html - Email body HTML (optional)
 * @returns {Promise}
 */
const sendEmail = async (to, subject, text, html = null) => {
    try {
        // In development, just log the email instead of sending
        if (process.env.NODE_ENV === 'development') {
            console.log('=== EMAIL NOTIFICATION ===');
            console.log('To:', to);
            console.log('Subject:', subject);
            console.log('Text:', text);
            if (html) console.log('HTML:', html);
            console.log('========================');
            return { success: true, message: 'Email logged (development mode)' };
        }

        const mailOptions = {
            from: emailConfig.auth.user,
            to: to,
            subject: subject,
            text: text,
            html: html || text
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent successfully:', info.messageId);
        return { success: true, messageId: info.messageId };

    } catch (error) {
        console.error('Email sending failed:', error);
        throw new Error('Failed to send email');
    }
};

/**
 * Send event registration confirmation email
 * @param {string} userEmail - User's email
 * @param {string} username - Username
 * @param {Object} event - Event details
 * @returns {Promise}
 */
const sendEventRegistrationEmail = async (userEmail, username, event) => {
    const subject = `Event Registration Confirmation - ${event.title}`;
    const text = `
Hello ${username},

You have successfully registered for the event "${event.title}".

Event Details:
- Date: ${event.date}
- Time: ${event.time}
- Location: ${event.location}
- Description: ${event.description}

We look forward to seeing you at the event!

Best regards,
Event Management Team
    `;

    const html = `
<h2>Event Registration Confirmation</h2>
<p>Hello ${username},</p>
<p>You have successfully registered for the event <strong>"${event.title}"</strong>.</p>

<h3>Event Details:</h3>
<ul>
    <li><strong>Date:</strong> ${event.date}</li>
    <li><strong>Time:</strong> ${event.time}</li>
    <li><strong>Location:</strong> ${event.location}</li>
    <li><strong>Description:</strong> ${event.description}</li>
</ul>

<p>We look forward to seeing you at the event!</p>

<p>Best regards,<br>Event Management Team</p>
    `;

    return await sendEmail(userEmail, subject, text, html);
};

/**
 * Send event update notification email
 * @param {Array} participantEmails - Array of participant emails
 * @param {Object} event - Updated event details
 * @returns {Promise}
 */
const sendEventUpdateEmail = async (participantEmails, event) => {
    const subject = `Event Update - ${event.title}`;
    const text = `
Hello,

The event "${event.title}" has been updated.

Updated Event Details:
- Date: ${event.date}
- Time: ${event.time}
- Location: ${event.location}
- Description: ${event.description}

Please check the updated details and let us know if you have any questions.

Best regards,
Event Management Team
    `;

    const html = `
<h2>Event Update</h2>
<p>Hello,</p>
<p>The event <strong>"${event.title}"</strong> has been updated.</p>

<h3>Updated Event Details:</h3>
<ul>
    <li><strong>Date:</strong> ${event.date}</li>
    <li><strong>Time:</strong> ${event.time}</li>
    <li><strong>Location:</strong> ${event.location}</li>
    <li><strong>Description:</strong> ${event.description}</li>
</ul>

<p>Please check the updated details and let us know if you have any questions.</p>

<p>Best regards,<br>Event Management Team</p>
    `;

    // Send to all participants
    const emailPromises = participantEmails.map(email => 
        sendEmail(email, subject, text, html)
    );

    return await Promise.all(emailPromises);
};

module.exports = {
    sendEmail,
    sendEventRegistrationEmail,
    sendEventUpdateEmail
};
