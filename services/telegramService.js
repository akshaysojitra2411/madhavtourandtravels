// Telegram Notification Service for Madhav Tour and Travels
const dns = require("dns");
if (dns.setDefaultResultOrder) dns.setDefaultResultOrder("ipv4first");
const https = require("https");
const mongoose = require("mongoose");
const Setting = require("../models/Setting");

// Helper to fetch live credentials from database (when online) or environment
async function getTelegramConfig() {
  let botToken = process.env.TELEGRAM_BOT_TOKEN || "";
  let chatId = process.env.TELEGRAM_CHAT_ID || "";
  let enabled = true;

  if (mongoose.connection.readyState === 1) {
    try {
      const settings = await Setting.find({
        key: { $in: ["telegram_bot_token", "telegram_chat_id", "telegram_notifications_enabled"] }
      });
      settings.forEach(s => {
        if (s.key === "telegram_bot_token" && s.value) botToken = s.value.trim();
        if (s.key === "telegram_chat_id" && s.value) chatId = s.value.trim();
        if (s.key === "telegram_notifications_enabled") enabled = s.value !== "false";
      });
    } catch (err) {
      // Database fallback if offline
    }
  }

  return { botToken, chatId, enabled };
}

// Send message to a single Telegram chat/group ID
function sendToSingleChat(botToken, singleChatId, text) {
  return new Promise((resolve) => {
    const payload = JSON.stringify({
      chat_id: singleChatId,
      text: text,
      parse_mode: "HTML",
      disable_web_page_preview: true
    });

    const options = {
      hostname: "api.telegram.org",
      port: 443,
      path: `/bot${botToken}/sendMessage`,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(payload)
      },
      timeout: 4500
    };

    const req = https.request(options, (res) => {
      let body = "";
      res.on("data", chunk => { body += chunk; });
      res.on("end", () => {
        try {
          const json = JSON.parse(body);
          if (json.ok) {
            resolve({ chatId: singleChatId, success: true, data: json.result });
          } else {
            console.warn("[Telegram Service] API returned error:", json.description);
            resolve({ chatId: singleChatId, success: false, reason: json.description });
          }
        } catch (e) {
          resolve({ chatId: singleChatId, success: false, reason: "Invalid JSON response" });
        }
      });
    });

    req.on("error", (err) => {
      console.warn("[Telegram Service] Network request failed:", err.message);
      resolve({ chatId: singleChatId, success: false, reason: err.message });
    });

    req.on("timeout", () => {
      req.destroy();
      console.warn("[Telegram Service] Request timed out.");
      resolve({ chatId: singleChatId, success: false, reason: "Timeout" });
    });

    req.write(payload);
    req.end();
  });
}

// Low-level HTTP POST sender supporting one or comma-separated multiple Chat IDs
async function sendRawTelegramMessage(botToken, chatId, text) {
  if (!botToken || !chatId) {
    return { success: false, reason: "Missing token or chatId" };
  }

  const chatIds = Array.from(
    new Set(
      String(chatId)
        .split(/[\s,;]+/)
        .map(id => id.trim())
        .filter(Boolean)
    )
  );

  if (chatIds.length === 0) {
    return { success: false, reason: "No valid chatId provided" };
  }

  const results = await Promise.all(
    chatIds.map(id => sendToSingleChat(botToken.trim(), id, text))
  );
  const firstSuccess = results.find(r => r.success);
  const firstError = results.find(r => !r.success);

  return {
    success: Boolean(firstSuccess),
    sentCount: results.filter(r => r.success).length,
    totalCount: results.length,
    reason: firstSuccess ? "" : (firstError?.reason || "Failed to deliver"),
    results
  };
}

// Public function: Send formatted trip booking inquiry notification
exports.sendInquiryNotification = async (inquiry) => {
  try {
    const config = await getTelegramConfig();
    if (!config.enabled || !config.botToken || !config.chatId) {
      return { success: false, reason: "Telegram notifications not configured or disabled" };
    }

    const digits = (inquiry.phone || "").replace(/\D/g, "");
    const tenDigits = digits.length > 10 ? digits.slice(-10) : digits;
    const fareNum = Number(inquiry.estimated_fare || inquiry.estimatedFare) || 0;
    const ref = inquiry.reference || "MTT-" + Math.floor(100000 + Math.random() * 900000);
    const pickupLoc = inquiry.pickup || "Not specified";
    const dropLoc = inquiry.drop_location || inquiry.drop || "Not specified";
    const travelTime = inquiry.travel_date || inquiry.travelDate || "Immediate";
    const car = inquiry.car_type || inquiry.carType || "Any Available";
    const trip = inquiry.trip_type || inquiry.tripType || "Outstation";
    const customerName = inquiry.name || "Customer";
    const notes = inquiry.message ? inquiry.message.trim() : "";

    const message =
      `🚨 <b>NEW BOOKING INQUIRY - MADHAV TOUR & TRAVELS</b>\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
      `🆔 <b>Reference ID:</b> <code>${ref}</code>\n` +
      `👤 <b>Customer Name:</b> <b>${customerName}</b>\n` +
      `📞 <b>Mobile Number:</b> <code>+91 ${tenDigits}</code>\n` +
      `📍 <b>Pickup Location:</b> ${pickupLoc}\n` +
      `🎯 <b>Drop Location:</b> ${dropLoc}\n` +
      `🚗 <b>Vehicle Requested:</b> ${car}\n` +
      `🛣️ <b>Trip Service:</b> ${trip}\n` +
      `📅 <b>Travel Date:</b> ${travelTime}\n` +
      (fareNum > 0 ? `💰 <b>Estimated Fare:</b> ₹${fareNum.toLocaleString("en-IN")}\n` : "") +
      (notes ? `📝 <b>Special Notes:</b> ${notes}\n` : "") +
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
      `⚡ <b>Quick Actions:</b>\n` +
      `👉 <a href="tel:+91${tenDigits}">📞 Call Customer Now</a>\n` +
      `👉 <a href="https://wa.me/91${tenDigits}?text=Hello%20${encodeURIComponent(customerName)}%2C%20we%20received%20your%20booking%20inquiry%20at%20Madhav%20Tour%20and%20Travels%20for%20${encodeURIComponent(car)}.%20Please%20let%20us%20know%20your%20timing.">💬 Chat on WhatsApp</a>`;

    return await sendRawTelegramMessage(config.botToken, config.chatId, message);
  } catch (err) {
    console.warn("[Telegram Service] Unexpected error:", err.message);
    return { success: false, reason: err.message };
  }
};

// Public function: Test connection with custom token and chat ID(s)
exports.sendTestNotification = async (customToken, customChatId) => {
  const saved = await getTelegramConfig();
  const token = customToken || saved.botToken;
  const chat = customChatId || saved.chatId;

  const testMessage =
    `✅ <b>MADHAV TOUR & TRAVELS - TELEGRAM BOT CONNECTED!</b>\n` +
    `━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
    `Your Telegram notification system is online and working properly.\n` +
    `Whenever a customer submits a booking inquiry on your website, you will receive an instant real-time alert here.\n` +
    `━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
    `🕒 <i>Tested on: ${new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} IST</i>`;

  return await sendRawTelegramMessage(token, chat, testMessage);
};

exports.sendRawTelegramMessage = sendRawTelegramMessage;
exports.getTelegramConfig = getTelegramConfig;
