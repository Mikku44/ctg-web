import type { BookingModel } from "~/models/booking";

const site = "https://www.creativetourguruthailand.com";

export function bookingLink(id?: string) {
  return id ? `${site}/checkout?id=${encodeURIComponent(id)}` : `${site}/check-your-booking`;
}

function escapeText(value: unknown) {
  return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

export function createUserConfirmBooking(booking: BookingModel, qrImage?: string) {
  const link = bookingLink(booking.id);
  const deposit = booking.totalDepositPrice && booking.totalDepositPrice > 0 ? booking.totalDepositPrice : 0;
  const amount = (deposit || booking.totalPrice).toLocaleString("en-US", { maximumFractionDigits: 2 });
  const name = [booking.firstName, booking.lastName].filter(Boolean).join(" ");
  const label = "font-size:10px;line-height:16px;text-transform:uppercase;letter-spacing:1px;color:#63728b;font-weight:600";
  const table = 'role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"';
  const divider = `
    <table ${table} style="border-collapse:collapse"><tr>
      <td width="14" height="28" bgcolor="#dce8f7" style="border-radius:0 14px 14px 0"></td>
      <td><div style="border-top:1px dashed #bcc9db;font-size:0;line-height:0">&nbsp;</div></td>
      <td width="14" bgcolor="#dce8f7" style="border-radius:14px 0 0 14px"></td>
    </tr></table>`;
  const field = (title: string, value: unknown) => `
    <div style="${label}">${title}</div>
    <div style="font-size:15px;font-weight:600;line-height:21px;margin-top:3px">${escapeText(value || "—")}</div>`;

  return `
  <div style="background-color:#dce8f7;background-image:linear-gradient(#b9dbef,#e5edf8 54%,#c4d7f1);padding:14px 12px 22px;font-family:Arial,Helvetica,sans-serif;color:#172440">
    <div style="max-width:480px;margin:0 auto">
      <img src="${site}/images/booking-flight.png" width="480" alt="" style="display:block;width:100%;height:auto;margin:0 auto">
      <h1 style="text-align:center;color:#2847a1;font-size:31px;letter-spacing:-1px;line-height:32px;margin:8px 0 21px">Your journey is<br>confirmed!</h1>
      <div style="background-color:#fff;border-radius:24px;overflow:hidden;overflow-wrap:anywhere;word-break:break-word">
        <div style="padding:21px 6% 8px">
          <table ${table}><tr>
            <td width="40"><img src="${site}/logo/logo.png" width="32" alt="CTG" style="display:block"></td>
            <td style="font-size:14px;line-height:17px;font-weight:bold">Creative Tour Guru<br><span style="color:#65738b;font-size:12px;font-weight:400">Thailand</span></td>
            <td align="right" style="padding-left:6px"><div style="${label}">${deposit && deposit < booking.totalPrice ? "Deposit paid" : "Total paid"}</div>
              <div style="font-size:19px;line-height:25px;font-weight:bold">${escapeText(booking.currency || "THB")} ${amount}</div>
            </td>
          </tr></table>
          <div style="border-top:1px solid #e7ecf4;margin:18px 0"></div>
          <div style="${label}">Tour</div>
          <div style="font-size:21px;line-height:26px;font-weight:bold;margin:4px 0">${escapeText(booking.tourName || booking.tour || "Private tour")}</div>
          ${booking.packageName ? `<div style="font-size:13px;line-height:19px;color:#526482">${escapeText(booking.packageName)}</div>` : ""}
        </div>
        ${divider}
        <div style="padding:7px 6%">
          ${field("Lead traveler", name)}
          <table ${table} style="margin-top:18px;table-layout:fixed"><tr>
            <td width="67%" valign="top">${field("Travel date", booking.date)}</td>
            <td align="right" valign="top">${field("Travelers", booking.people)}</td>
          </tr></table>
        </div>
        ${divider}
        <div style="padding:4px 14px 14px;text-align:center">
          <div style="${label}">Booking reference</div>
          <div style="font-size:16px;line-height:24px;font-weight:bold;letter-spacing:.6px">${escapeText(booking.id)}</div>
          ${qrImage && booking.id ? `<a href="${link}"><img src="${escapeText(qrImage)}" width="132" height="132" alt="Scan to view booking" style="display:block;margin:4px auto 8px;border:0"></a>` : ""}
          <a href="${link}" style="display:block;margin-top:10px;background-color:#304db2;border-radius:13px;color:#fff;font-size:16px;font-weight:600;line-height:21px;text-decoration:none;padding:15px">View booking</a>
        </div>
      </div>
      <div style="text-align:center;padding-top:19px;font-size:13px;line-height:22px">
        <a href="https://line.me/ti/p/Z-jqyT7THX" style="color:#234489">LINE Official</a>
        &nbsp; · &nbsp; <a href="tel:+66615097533" style="color:#234489">+66 61 509 7533</a>
      </div>
    </div>
  </div>`;
}

/**
 * Formal Admin Notification
 * Optimized for quick scanning and data density
 */
export function createAdminNotificationBooking(booking: BookingModel) {
  const adminBlue = "#0055FF";

  return `
<div style="background-color: #F4F4F5; padding: 40px 20px; font-family: -apple-system, sans-serif;">
  <div style="max-width: 500px; margin: 0 auto; background: #FFF; border: 1px solid #E4E4E7; border-radius: 12px;">
    <div style="padding: 24px; border-bottom: 1px solid #F4F4F5;">
      <div style="font-size: 10px; font-weight: 800; color: ${adminBlue}; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px;">Operations</div>
      <h2 style="margin: 0; font-size: 18px; font-weight: 600;">New Booking Received</h2>
    </div>

    <div style="padding: 24px;">
      <table width="100%" style="border-collapse: collapse;">
        <tr>
          <td style="padding-bottom: 16px;">
            <div style="font-size: 12px; color: #71717A;">Customer</div>
            <div style="font-size: 14px; font-weight: 500;">${booking.firstName} ${booking.lastName || ''}</div>
          </td>
          <td style="padding-bottom: 16px; text-align: right;">
            <div style="font-size: 12px; color: #71717A;">Revenue</div>
            <div style="font-size: 14px; font-weight: 600; color: #10B981;">${booking.currency || 'THB'} ${booking.totalPrice.toLocaleString()}</div>
          </td>
        </tr>
      </table>

      <div style="background: #F8FAFC; border-radius: 6px; padding: 16px; margin: 8px 0 24px;">
        <div style="margin-bottom: 8px;">
          <span style="font-size: 12px; color: #71717A;">Tour:</span>
          <span style="font-size: 12px; font-weight: 600; margin-left: 8px;">${booking.tourName}</span>
        </div>
        <div>
          <span style="font-size: 12px; color: #71717A;">Date:</span>
          <span style="font-size: 12px; font-weight: 600; margin-left: 8px;">${booking.date}</span>
        </div>
      </div>

      <a href="https://creativetourguruthailand.com/admin/bookings?id=${booking.id}" 
         style="display: block; background: ${adminBlue}; color: #FFF; text-align: center; padding: 12px; border-radius: 6px; text-decoration: none; font-size: 13px; font-weight: 600;">
         View Order Details
      </a>
    </div>
  </div>
</div>
`;
}

export function createBookingEmail(booking: BookingModel) {
  const accentColor = "#4F46E5"; // Modern Indigo for "In Progress"
  const textMain = "#1A1A1A";
  const textSub = "#666666";
  const borderColor = "#EEEEEE";

  return `
<div style="background-color: #FFFFFF; padding: 40px 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: ${textMain}; line-height: 1.6;">
  <div style="max-width: 540px; margin: 0 auto; border: 1px solid ${borderColor}; border-radius: 12px; overflow: hidden;">
    
    <div style="padding: 40px 40px 20px;">
      <div style="display: inline-block; background-color: #EEF2FF; color: ${accentColor}; padding: 4px 12px; border-radius: 4px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 16px;">
        Request Received
      </div>
      <h1 style="font-size: 26px; font-weight: 600; margin: 0; letter-spacing: -0.5px;">Your Booking Request</h1>
      <p style="color: ${textSub}; font-size: 15px; margin-top: 12px;">
        Hi ${booking.firstName}, we have received your request for <strong>${booking.tourName}</strong>. 
        Our team is currently reviewing the availability and will get back to you shortly.
      </p>
    </div>

    <div style="padding: 0 40px 30px;">
      <div style="border-top: 1px solid ${borderColor}; margin-bottom: 30px;">
        <table width="100%" style="border-collapse: collapse; margin-top: 10px;">
          <tr>
            <td style="padding: 12px 0; border-bottom: 1px solid #FAFAFA;">
              <span style="font-size: 11px; color: ${textSub}; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Reference ID</span>
              <div style="font-size: 14px; font-weight: 500;">#${booking.id}</div>
            </td>
            <td style="padding: 12px 0; border-bottom: 1px solid #FAFAFA; text-align: right;">
              <span style="font-size: 11px; color: ${textSub}; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Status</span>
              <div style="font-size: 14px; font-weight: 600; color: ${accentColor};">Pending Review</div>
            </td>
          </tr>
          <tr>
            <td style="padding: 12px 0; border-bottom: 1px solid #FAFAFA;">
              <span style="font-size: 11px; color: ${textSub}; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Tour Date</span>
              <div style="font-size: 14px; font-weight: 500;">${booking.date}</div>
            </td>
            <td style="padding: 12px 0; border-bottom: 1px solid #FAFAFA; text-align: right;">
              <span style="font-size: 11px; color: ${textSub}; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">Travelers</span>
              <div style="font-size: 14px; font-weight: 500;">${booking.people} Guest(s)</div>
            </td>
          </tr>
        </table>
      </div>

      <div style="background-color: #F9FAFB; border-radius: 8px; padding: 24px; text-align: center;">
        <p style="margin: 0 0 16px 0; font-size: 13px; color: ${textSub};">For immediate assistance or group inquiries:</p>
        <div style="display: block;">
          <a href="https://line.me/ti/p/Z-jqyT7THX" style="text-decoration: none; color: #00B900; font-size: 14px; font-weight: 600; margin-right: 15px;">
            LINE Official
          </a>
          <span style="color: #DDD;">|</span>
          <a href="tel:+66615097533" style="text-decoration: none; color: ${textMain}; font-size: 14px; font-weight: 600; margin-left: 15px;">
            +66 61 509 7533
          </a>
        </div>
      </div>
    </div>

    <div style="background-color: #FAFAFA; padding: 24px 40px; text-align: center; border-top: 1px solid ${borderColor};">
      <p style="margin: 0; font-size: 11px; color: #999; text-transform: uppercase; letter-spacing: 1px;">
        Creative Tour Guru Thailand
      </p>
    </div>
  </div>
</div>
`;
}