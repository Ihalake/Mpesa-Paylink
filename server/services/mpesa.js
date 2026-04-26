// gets a temporary access token and then tells Safaricom to prompt the user's phone.

const axios = require("axios");


const DARAJA_BASE_URL = "https://sandbox.safaricom.co.ke";



let tokenCache = {
  token: null,
  expiresAt: 0,
};


async function getAccessToken() {
  const now = Date.now();

  if (tokenCache.token && tokenCache.expiresAt > now + 60000) {
    return tokenCache.token;
  }

  // Combine Consumer Key and Secret, then Base64-encode them
  
  const auth = Buffer.from(
    `${process.env.MPESA_CONSUMER_KEY}:${process.env.MPESA_CONSUMER_SECRET}`
  ).toString("base64");

  
  const response = await axios.get(
    `${DARAJA_BASE_URL}/oauth/v1/generate?grant_type=client_credentials`,
    {
      headers: {
        Authorization: `Basic ${auth}`,
      },
    }
  );

  tokenCache = {
    token: response.data.access_token,
    expiresAt: now + response.data.expires_in * 1000,
  };

  return tokenCache.token;
}


/**
 * Initiate an STK Push request.
 * This triggers the M-Pesa payment prompt on the customer's phone.
 *
 * @param {string} phone   - Phone number in 254XXXXXXXXX format
 * @param {number} amount  - Amount in KES
 * @param {string} linkId  - Your internal reference (the payment link ID)
 */

async function initiateSTKPush(phone, amount, linkId) {
  const token = await getAccessToken();
  const timestamp = generateTimestamp();
  const shortcode = process.env.MPESA_SHORTCODE;
  const passkey = process.env.MPESA_PASSKEY;

  // The password is a Base64 encoding of: Shortcode + Passkey + Timestamp
  
  const password = Buffer.from(shortcode + passkey + timestamp).toString(
    "base64"
  );

  const payload = {
    BusinessShortCode: shortcode,
    Password: password,
    Timestamp: timestamp,
    TransactionType: "CustomerPayBillOnline",
    Amount: Math.ceil(amount), // M-Pesa only accepts whole numbers
    PartyA: phone,             // The phone number being charged (the customer)
    PartyB: shortcode,         // The business receiving the payment
    PhoneNumber: phone,
    CallBackURL: process.env.MPESA_CALLBACK_URL,
    AccountReference: linkId.slice(0, 12),
    TransactionDesc: `Payment for invoice ${linkId.slice(0, 8)}`,
  };

  const response = await axios.post(
    `${DARAJA_BASE_URL}/mpesa/stkpush/v1/processrequest`,
    payload,
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
}

// Generate a timestamp 

function generateTimestamp() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");

  return (
    now.getFullYear() +
    pad(now.getMonth() + 1) + 
    pad(now.getDate()) +
    pad(now.getHours()) +
    pad(now.getMinutes()) +
    pad(now.getSeconds())
  );
}

module.exports = { initiateSTKPush };