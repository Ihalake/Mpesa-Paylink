//Functions that talk to external systems (your backend API). No React code here, just plain JavaScript functions that make HTTP requests.
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
});

export async function createLink(data) {
  const response = await api.post("/links", data);
  return response.data;
}

export async function getLinks() {
  const response = await api.get("/links");
  return response.data;
}

export async function getLink(id) {
  const response = await api.get(`/links/${id}`);
  return response.data;
}

export async function initiatePayment(linkId, phone) {
  const response = await api.post("/pay", { linkId, phone });
  return response.data;
}

export async function checkPaymentStatus(linkId) {
  const response = await api.get(`/payment-status/${linkId}`);
  return response.data;
}

export function getReceiptUrl(linkId) {
  return `http://localhost:5000/api/receipts/${linkId}`;
}