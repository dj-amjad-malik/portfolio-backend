import express from "express";
import nodemailer from "nodemailer";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());
app.use(cors({
  origin: ["http://localhost:8080", process.env.CLIENT_URL].filter(Boolean),
  methods: ["GET", "POST"],
  credentials: true,
}));

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// POST /api/booking
app.post("/api/booking", async (req, res) => {
  const { name, email, phone, eventType, eventDate, venue, message } = req.body;

  if (!name || !email || !phone || !eventType || !eventDate) {
    return res.status(400).json({ error: "Please fill all required fields." });
  }

  // Email to you (the DJ)
  const toOwner = {
    from: `"DJ Portfolio" <${process.env.EMAIL_USER}>`,
    to: process.env.EMAIL_USER,
    replyTo: email,
    subject: `New Booking Inquiry — ${eventType} | ${name}`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:auto;background:#0a0a0a;color:#e5e5e5;border:1px solid #222;border-radius:8px;overflow:hidden;">
        <div style="background:linear-gradient(90deg,#dc267f,#9333ea);padding:20px 28px;">
          <h2 style="margin:0;color:#fff;font-size:20px;letter-spacing:1px;">New Booking Inquiry</h2>
        </div>
        <div style="padding:28px;">
          <table style="width:100%;border-collapse:collapse;font-size:14px;">
            <tr style="border-bottom:1px solid #222;"><td style="padding:10px 0;color:#888;width:140px;">Name</td><td style="padding:10px 0;color:#fff;font-weight:600;">${name}</td></tr>
            <tr style="border-bottom:1px solid #222;"><td style="padding:10px 0;color:#888;">Email</td><td style="padding:10px 0;color:#fff;">${email}</td></tr>
            <tr style="border-bottom:1px solid #222;"><td style="padding:10px 0;color:#888;">Phone</td><td style="padding:10px 0;color:#fff;">${phone}</td></tr>
            <tr style="border-bottom:1px solid #222;"><td style="padding:10px 0;color:#888;">Event Type</td><td style="padding:10px 0;color:#fff;">${eventType}</td></tr>
            <tr style="border-bottom:1px solid #222;"><td style="padding:10px 0;color:#888;">Event Date</td><td style="padding:10px 0;color:#fff;">${eventDate}</td></tr>
            <tr style="border-bottom:1px solid #222;"><td style="padding:10px 0;color:#888;">Venue / City</td><td style="padding:10px 0;color:#fff;">${venue || "—"}</td></tr>
            <tr><td style="padding:10px 0;color:#888;vertical-align:top;">Message</td><td style="padding:10px 0;color:#fff;">${message || "—"}</td></tr>
          </table>
        </div>
        <div style="padding:16px 28px;background:#111;font-size:11px;color:#555;text-align:center;">
          Reply to this email to respond directly to ${name}
        </div>
      </div>
    `,
  };

  // Confirmation email to the client
  const toClient = {
    from: `"DJ Amjad Malik" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: `Got your inquiry, ${name.split(" ")[0]}! — DJ Amjad Malik`,
    html: `
      <div style="font-family:sans-serif;max-width:600px;margin:auto;background:#0a0a0a;color:#e5e5e5;border:1px solid #222;border-radius:8px;overflow:hidden;">
        <div style="background:linear-gradient(90deg,#dc267f,#9333ea);padding:20px 28px;">
          <h2 style="margin:0;color:#fff;font-size:20px;letter-spacing:1px;">Thanks for reaching out!</h2>
        </div>
        <div style="padding:28px;font-size:14px;line-height:1.8;color:#ccc;">
          <p>Hey <strong style="color:#fff;">${name.split(" ")[0]}</strong>,</p>
          <p>I've received your inquiry for a <strong style="color:#fff;">${eventType}</strong> on <strong style="color:#fff;">${eventDate}</strong>.</p>
          <p>I'll get back to you within <strong style="color:#dc267f;">24 hours</strong>.</p>
          <table style="width:100%;border-collapse:collapse;font-size:13px;margin-top:16px;">
            <tr style="border-bottom:1px solid #222;"><td style="padding:8px 0;color:#888;width:120px;">Event</td><td style="padding:8px 0;">${eventType}</td></tr>
            <tr style="border-bottom:1px solid #222;"><td style="padding:8px 0;color:#888;">Date</td><td style="padding:8px 0;">${eventDate}</td></tr>
            <tr style="border-bottom:1px solid #222;"><td style="padding:8px 0;color:#888;">Venue</td><td style="padding:8px 0;">${venue || "—"}</td></tr>
            <tr><td style="padding:8px 0;color:#888;">Phone</td><td style="padding:8px 0;">${phone}</td></tr>
          </table>
          <p style="margin-top:28px;color:#888;font-size:12px;">
            Urgent? Call <a href="tel:+919989828508" style="color:#dc267f;">+91 99898 28508</a> or DM
            <a href="https://instagram.com/amjad_maliik" style="color:#dc267f;">@amjad_maliik</a>
          </p>
        </div>
        <div style="padding:16px 28px;background:#111;font-size:11px;color:#555;text-align:center;">
          DJ Amjad Malik · Hyderabad, India
        </div>
      </div>
    `,
  };

  try {
    await transporter.sendMail(toOwner);
    await transporter.sendMail(toClient);
    return res.status(200).json({ success: true, message: "Inquiry sent!" });
  } catch (err) {
    console.error("Mail error:", err);
    return res.status(500).json({ error: "Failed to send email. Please try again." });
  }
});

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));