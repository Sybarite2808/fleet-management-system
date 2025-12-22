import nodemailer from "nodemailer";

const {
  EMAIL_HOST,
  EMAIL_PORT,
  EMAIL_USER,
  EMAIL_PASS,
  EMAIL_FROM,
} = process.env;

if (!EMAIL_HOST || !EMAIL_USER || !EMAIL_PASS) {
  console.warn("Mailer disabled: EMAIL_* env vars not set");
}

const transporter =
  EMAIL_HOST && EMAIL_USER && EMAIL_PASS
    ? nodemailer.createTransport({
        host: EMAIL_HOST,
        port: Number(EMAIL_PORT),
        secure: false,
        auth: {
          user: EMAIL_USER,
          pass: EMAIL_PASS,
        },
      })
    : null;

if (transporter) {
  transporter
    .verify()
    .then(() => console.log("Mailer: SMTP connection verified"))
    .catch((err) =>
      console.error("Mailer: SMTP verification failed", err.message)
    );
}

export const sendMail = async ({ to, subject, html }) => {
  if (!transporter) {
    console.warn("Mailer skipped: transporter not ready");
    return;
  }

  return transporter.sendMail({
    from: EMAIL_FROM || EMAIL_USER,
    to,
    subject,
    html,
  });
};
