// Dual-Number WhatsApp Notification Service for Madhav Tour & Travels
const dns = require("dns");
if (dns.setDefaultResultOrder) dns.setDefaultResultOrder("ipv4first");
const https = require("https");
const mongoose = require("mongoose");
const Setting = require("../models/Setting");

// Default fallback recipients when none specified in settings
const DEFAULT_RECIPIENTS = ["917600030010", "917600030050"];

// Normalize an Indian phone number or preserve a WhatsApp group ID
function normalizeRecipient(raw) {
  const trimmed = (raw || "").trim();
  if (!trimmed) return null;
  if (trimmed.includes("@g.us") || trimmed.includes("@c.us")) {
    return trimmed;
  }
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length < 10) return null;
  if (digits.length === 10) return "91" + digits;
  return digits;
}

// Parse comma/newline-separated target phone numbers into a deduplicated list
function parseRecipientList(rawRecipients, primaryPhone, secondaryPhone) {
  const candidates = [];
  if (rawRecipients && rawRecipients.trim()) {
    rawRecipients.split(/[\r\n,;]+/).forEach(item => candidates.push(item));
  } else {
    if (primaryPhone) candidates.push(primaryPhone);
    if (secondaryPhone) candidates.push(secondaryPhone);
  }

  const unique = [];
  const seen = new Set();
  for (const c of candidates) {
    const normalized = normalizeRecipient(c);
    if (normalized && !seen.has(normalized)) {
      seen.add(normalized);
      unique.push(normalized);
    }
  }

  return unique.length > 0 ? unique : [...DEFAULT_RECIPIENTS];
}

// Load WhatsApp alert configuration from MongoDB (if online) or environment
async function getWhatsAppConfig(overrides = {}) {
  const config = {
    provider: process.env.WHATSAPP_PROVIDER || "greenapi",
    enabled: process.env.WHATSAPP_ALERTS_ENABLED !== "false",
    recipientsRaw: process.env.WHATSAPP_ALERT_RECIPIENTS || "",
    primaryPhone: "+91 76000 30010",
    secondaryPhone: "+91 76000 30050",
    greenApiUrl: process.env.GREENAPI_API_URL || "https://7103.api.greenapi.com",
    greenIdInstance: process.env.GREENAPI_ID_INSTANCE || "",
    greenApiToken: process.env.GREENAPI_API_TOKEN || "",
    metaPhoneNumberId: process.env.META_WA_PHONE_NUMBER_ID || "",
    metaAccessToken: process.env.META_WA_ACCESS_TOKEN || "",
    metaTemplateName: process.env.META_WA_TEMPLATE_NAME || "hello_world"
  };

  // Query MongoDB only when connection is actively established
  if (mongoose.connection.readyState === 1) {
    try {
      const keys = [
        "phone",
        "secondary_phone",
        "whatsapp_provider",
        "whatsapp_alerts_enabled",
        "whatsapp_alert_recipients",
        "greenapi_api_url",
        "greenapi_id_instance",
        "greenapi_api_token",
        "meta_wa_phone_number_id",
        "meta_wa_access_token",
        "meta_wa_template_name"
      ];
      const rows = await Setting.find({ key: { $in: keys } });
      rows.forEach(r => {
        const val = (r.value || "").trim();
        if (r.key === "phone" && val && !val.includes("98765")) config.primaryPhone = val;
        if (r.key === "secondary_phone" && val && !val.includes("98111")) config.secondaryPhone = val;
        if (r.key === "whatsapp_provider" && val) config.provider = val;
        if (r.key === "whatsapp_alerts_enabled") config.enabled = val !== "false";
        if (r.key === "whatsapp_alert_recipients" && val) config.recipientsRaw = val;
        if (r.key === "greenapi_api_url" && val) config.greenApiUrl = val;
        if (r.key === "greenapi_id_instance" && val) config.greenIdInstance = val;
        if (r.key === "greenapi_api_token" && val) config.greenApiToken = val;
        if (r.key === "meta_wa_phone_number_id" && val) config.metaPhoneNumberId = val;
        if (r.key === "meta_wa_access_token" && val) config.metaAccessToken = val;
        if (r.key === "meta_wa_template_name" && val) config.metaTemplateName = val;
      });
    } catch (err) {
      // Fall back silently to environment defaults
    }
  }

  // Apply explicit overrides (used when clicking Test button before saving)
  Object.keys(overrides).forEach(k => {
    if (overrides[k] !== undefined && overrides[k] !== "") {
      config[k] = typeof overrides[k] === "string" ? overrides[k].trim() : overrides[k];
    }
  });

  config.recipients = parseRecipientList(
    config.recipientsRaw,
    config.primaryPhone,
    config.secondaryPhone
  );

  return config;
}

// Generic HTTPS JSON POST helper with safe timeout for serverless runtimes
function postJsonHttps(fullUrl, bodyObj, extraHeaders = {}) {
  return new Promise((resolve) => {
    try {
      const normalizedUrl = /^https?:\/\//i.test(fullUrl) ? fullUrl : `https://${fullUrl}`;
      const parsed = new URL(normalizedUrl);
      const payload = JSON.stringify(bodyObj);

      const options = {
        hostname: parsed.hostname,
        port: parsed.port || 443,
        path: parsed.pathname + parsed.search,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Content-Length": Buffer.byteLength(payload),
          ...extraHeaders
        },
        timeout: 4500
      };

      const req = https.request(options, (res) => {
        let body = "";
        res.on("data", chunk => { body += chunk; });
        res.on("end", () => {
          try {
            const json = body ? JSON.parse(body) : {};
            const ok = res.statusCode >= 200 && res.statusCode < 300;
            resolve({
              success: ok,
              status: res.statusCode,
              data: json,
              reason: ok ? "" : (json.error?.message || json.message || `HTTP ${res.statusCode}`)
            });
          } catch (e) {
            resolve({ success: false, status: res.statusCode, reason: "Invalid JSON response" });
          }
        });
      });

      req.on("error", (err) => resolve({ success: false, reason: err.message }));
      req.on("timeout", () => {
        req.destroy();
        resolve({ success: false, reason: "Request timed out" });
      });

      req.write(payload);
      req.end();
    } catch (err) {
      resolve({ success: false, reason: err.message });
    }
  });
}

// Format a readable WhatsApp text message for booking inquiries
function formatInquiryWhatsAppMessage(inquiry) {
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

  const replyText = encodeURIComponent(
    `Hello ${customerName}, greetings from Madhav Tour & Travels regarding your booking [${ref}] for ${car}.`
  );

  return (
    `*NEW BOOKING INQUIRY - MADHAV TOUR & TRAVELS*\n` +
    `-----------------------------------\n` +
    `*Reference ID:* ${ref}\n` +
    `*Customer:* ${customerName}\n` +
    `*Phone:* +91 ${tenDigits}\n` +
    `*Route:* ${pickupLoc} -> ${dropLoc}\n` +
    `*Vehicle:* ${car}\n` +
    `*Trip Service:* ${trip}\n` +
    `*Travel Date:* ${travelTime}\n` +
    (fareNum > 0 ? `*Estimated Fare:* Rs. ${fareNum.toLocaleString("en-IN")}\n` : "") +
    (notes ? `*Notes:* ${notes}\n` : "") +
    `-----------------------------------\n` +
    `Call Customer: tel:+91${tenDigits}\n` +
    `WhatsApp Customer: https://wa.me/91${tenDigits}?text=${replyText}`
  );
}

// Send via GREEN-API (Free Developer Plan supports up to 3 chats cleanly)
async function sendViaGreenApi(config, recipient, messageText) {
  if (!config.greenIdInstance || !config.greenApiToken) {
    return { recipient, success: false, reason: "Missing GREEN-API idInstance or apiTokenInstance" };
  }

  const baseUrl = config.greenApiUrl.replace(/\/+$/, "");
  const endpoint = `${baseUrl}/waInstance${config.greenIdInstance}/sendMessage/${config.greenApiToken}`;
  const chatId = recipient.includes("@") ? recipient : `${recipient}@c.us`;

  const res = await postJsonHttps(endpoint, { chatId, message: messageText });
  return { recipient, ...res };
}

// Send via Official Meta WhatsApp Business Cloud API
async function sendViaMetaCloud(config, recipient, inquiry, isTest = false) {
  if (!config.metaPhoneNumberId || !config.metaAccessToken) {
    return { recipient, success: false, reason: "Missing Meta Phone Number ID or Access Token" };
  }
  if (recipient.includes("@g.us")) {
    return { recipient, success: false, reason: "Meta Cloud API does not support Group IDs" };
  }

  const cleanPhone = recipient.replace(/\D/g, "");
  const endpoint = `https://graph.facebook.com/v21.0/${config.metaPhoneNumberId}/messages`;
  const templateName = config.metaTemplateName || "hello_world";

  const payload = {
    messaging_product: "whatsapp",
    to: cleanPhone,
    type: "template",
    template: {
      name: templateName,
      language: { code: templateName === "hello_world" ? "en_US" : "en" }
    }
  };

  // Attach dynamic booking fields for custom templates (hello_world accepts zero params)
  if (!isTest && templateName !== "hello_world" && inquiry) {
    const digits = (inquiry.phone || "").replace(/\D/g, "");
    const tenDigits = digits.length > 10 ? digits.slice(-10) : digits;
    payload.template.components = [
      {
        type: "body",
        parameters: [
          { type: "text", text: inquiry.reference || "MTT-NEW" },
          { type: "text", text: inquiry.name || "Customer" },
          { type: "text", text: `+91 ${tenDigits}` },
          { type: "text", text: `${inquiry.pickup || "Surat"} to ${inquiry.drop_location || inquiry.drop || "Outstation"}` },
          { type: "text", text: inquiry.car_type || inquiry.carType || "Cab" },
          { type: "text", text: inquiry.travel_date || inquiry.travelDate || "Immediate" }
        ]
      }
    ];
  }

  const res = await postJsonHttps(endpoint, payload, {
    Authorization: `Bearer ${config.metaAccessToken}`
  });
  return { recipient, ...res };
}

// Dispatch message to all target WhatsApp numbers using configured provider
async function dispatchToAllRecipients(config, messageText, inquiry = null, isTest = false) {
  const tasks = config.recipients.map(recipient => {
    if (config.provider === "meta") {
      return sendViaMetaCloud(config, recipient, inquiry, isTest);
    }
    return sendViaGreenApi(config, recipient, messageText);
  });

  const results = await Promise.all(tasks);
  const sentCount = results.filter(r => r.success).length;
  return {
    success: sentCount > 0,
    sentCount,
    totalCount: results.length,
    results
  };
}

// Public: Send automated booking alert to both configured WhatsApp numbers
exports.sendInquiryNotification = async (inquiry) => {
  try {
    const config = await getWhatsAppConfig();
    if (!config.enabled) {
      return { success: false, reason: "WhatsApp alerts disabled in settings" };
    }

    const isConfigured = config.provider === "meta"
      ? Boolean(config.metaPhoneNumberId && config.metaAccessToken)
      : Boolean(config.greenIdInstance && config.greenApiToken);

    if (!isConfigured) {
      return { success: false, reason: "WhatsApp provider credentials not configured" };
    }

    const messageText = formatInquiryWhatsAppMessage(inquiry);
    return await dispatchToAllRecipients(config, messageText, inquiry, false);
  } catch (err) {
    console.warn("[WhatsApp Service Warning]", err.message);
    return { success: false, reason: err.message };
  }
};

// Public: Send verification test alert to all configured numbers
exports.sendTestNotification = async (overrides = {}) => {
  const config = await getWhatsAppConfig(overrides);
  const timestamp = new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
  const testMessage =
    `*MADHAV TOUR & TRAVELS - WHATSAPP ALERTS ACTIVE!*\n` +
    `-----------------------------------\n` +
    `Dual-number WhatsApp booking notifications are online.\n` +
    `Target Numbers: ${config.recipients.map(r => (r.includes("@") ? r : "+" + r)).join(", ")}\n` +
    `Tested on: ${timestamp} IST`;

  return await dispatchToAllRecipients(config, testMessage, null, true);
};

exports.getWhatsAppConfig = getWhatsAppConfig;
