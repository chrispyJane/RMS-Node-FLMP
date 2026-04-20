import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

transporter.verify((error, success) => {
  if (error) {
    console.log("SMTP connection error:", error);
  } else {
    console.log("SMTP server ready to send emails");
  }
});

const sendEmail = async (email, otp) => {
    const resetLink = `http://localhost:${process.env.PORT || 3000}/reset-password/${email}`;
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: "Password Reset OTP",
        text: `Click the following link to reset your password: ${resetLink}`,
        html: `
        <p>Use the following OTP to reset your password:</p>
        <p>OTP: ${otp}</p>
        <p>It expires in 10 minutes</p>
        `,
    };
  try {
    await transporter.sendMail(mailOptions);
  } catch (err) {
    console.error('Email error:', err);
    throw new Error("Error sending password reset email");
  }
};

export default sendEmail;
