export function createWelcomeEmailTemplate(name, clientURL) {
  return `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Welcome to Messenger</title>
  </head>

  <body style="
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    line-height: 1.6;
    color: #333;
    max-width: 600px;
    margin: 0 auto;
    padding: 20px;
    background-color: #f5f5f5;
  ">

    <!-- HEADER -->
    <div style="
      background: linear-gradient(to right, #36D1DC, #5B86E5);
      padding: 30px;
      text-align: center;
      border-radius: 12px 12px 0 0;
    ">
      <img
        src="https://res.cloudinary.com/dy6ldzpmy/image/upload/w_80,h_80,c_fill,f_auto,q_auto/v1770029728/10691870_b9s2qv.jpg"
        alt="Messenger Logo"
        style="
          width: 80px;
          height: 80px;
          margin-bottom: 20px;
          border-radius: 50%;
          background-color: white;
          padding: 10px;
        "
      >
      <h1 style="
        color: white;
        margin: 0;
        font-size: 28px;
        font-weight: 600;
      ">
        Welcome to Messenger!
      </h1>
    </div>

    <!-- CONTENT -->
    <div style="
      background-color: #ffffff;
      padding: 35px;
      border-radius: 0 0 12px 12px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.05);
    ">
      <p style="font-size: 18px; color: #5B86E5;">
        <strong>Hello ${name},</strong>
      </p>

      <p>
        We're excited to have you join our messaging platform! Messenger connects
        you with friends, family, and colleagues in real-time.
      </p>

      <div style="
        background-color: #f8f9fa;
        padding: 25px;
        border-radius: 10px;
        margin: 25px 0;
        border-left: 4px solid #36D1DC;
      ">
        <p style="margin-top: 0;"><strong>Get started in just a few steps:</strong></p>
        <ul style="padding-left: 20px; margin: 0;">
          <li>Set up your profile picture</li>
          <li>Find and add your contacts</li>
          <li>Start a conversation</li>
          <li>Share photos, videos, and more</li>
        </ul>
      </div>

      <!-- CTA BUTTON (MIS EN VALEUR) -->
      <div style="
        text-align: center;
        margin: 40px 0 10px 0;
      ">
        <a
          href="${clientURL}"
          style="
            background-color: #1E90FF;
            color: #ffffff;
            text-decoration: none;
            padding: 16px 36px;
            border-radius: 999px;
            font-size: 16px;
            font-weight: 600;
            display: inline-block;
            box-shadow: 0 6px 20px rgba(30,144,255,0.4);
          "
        >
          🚀 Open Messenger
        </a>
      </div>

      <p style="text-align: center; font-size: 14px; color: #666;">
        Click the button above to start messaging instantly.
      </p>

      <p style="margin-top: 25px;">
        If you need any help or have questions, we're always here to assist you.
      </p>

      <p>
        Best regards,<br>
        <strong>The Messenger Team</strong>
      </p>
    </div>

    <!-- FOOTER -->
    <div style="
      text-align: center;
      padding: 20px;
      color: #999;
      font-size: 12px;
    ">
      <p>© 2025 Messenger. All rights reserved.</p>
    </div>

  </body>
  </html>
  `;
}
