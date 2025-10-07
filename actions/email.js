// actions/email.js
'use server';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export const sendEmail = async ({ to, subject, reactComponent }) => {
  try {
    const { data, error } = await resend.emails.send({
      from: 'Wealth App <onboarding@resend.dev>', // Must be this address in sandbox mode
      to: [to],
      subject: subject,
      react: reactComponent,
    });

    if (error) {
      console.error("Resend Error:", error);
      return { error: error.message };
    }
    return { success: true, data };
  } catch (error) {
    return { error: 'Failed to send email.' };
  }
};