const DEFAULT_API_PATH = "/api/x_tepv_tlcc/tlcc_lead_intake/leads";
const REQUIRED_FIELDS = ["first_name", "last_name", "email", "company_name", "short_description"];

const sendJson = (res, status, body) => res.status(status).json(body);

const getPayload = (body) => {
  if (typeof body === "string") {
    try {
      return JSON.parse(body);
    } catch {
      return null;
    }
  }
  return body;
};

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendJson(res, 405, { error: "Method not allowed. Use POST." });
  }

  const contentType = req.headers["content-type"] || "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return sendJson(res, 415, { error: "Content-Type must be application/json." });
  }

  const payload = getPayload(req.body);
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return sendJson(res, 400, { error: "Request body must be a valid JSON object." });
  }

  const missingFields = REQUIRED_FIELDS.filter((field) => typeof payload[field] !== "string" || !payload[field].trim());
  if (missingFields.length) {
    return sendJson(res, 400, { error: `Please provide: ${missingFields.join(", ")}.` });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)) {
    return sendJson(res, 400, { error: "Please provide a valid work email address." });
  }

  const { SN_INSTANCE_URL, SN_API_USER, SN_API_PASSWORD } = process.env;
  const apiPath = process.env.SN_API_PATH || DEFAULT_API_PATH;
  if (!SN_INSTANCE_URL || !SN_API_USER || !SN_API_PASSWORD) {
    return sendJson(res, 500, { error: "Lead intake is not configured. Please contact the site administrator." });
  }

  let endpoint;
  try {
    const base = new URL(SN_INSTANCE_URL);
    if (base.protocol !== "https:") throw new Error("SN_INSTANCE_URL must use HTTPS.");
    endpoint = new URL(apiPath, base);
    if (endpoint.origin !== base.origin) throw new Error("SN_API_PATH must stay on the ServiceNow instance host.");
  } catch {
    return sendJson(res, 500, { error: "ServiceNow endpoint configuration is invalid." });
  }

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Basic ${Buffer.from(`${SN_API_USER}:${SN_API_PASSWORD}`).toString("base64")}`,
      },
      body: JSON.stringify(payload),
    });

    const responseText = await response.text();
    let result;
    try {
      result = responseText ? JSON.parse(responseText) : {};
    } catch {
      result = { error: "ServiceNow returned an unreadable response." };
    }
    return sendJson(res, response.status, result);
  } catch {
    return sendJson(res, 502, { error: "Could not reach ServiceNow. Please try again shortly." });
  }
};
