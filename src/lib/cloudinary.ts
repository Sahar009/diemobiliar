import crypto from "crypto";
import { ApiError } from "@/lib/api";

// Parses CLOUDINARY_URL=cloudinary://<key>:<secret>@<cloud>
function getConfig() {
  const url = process.env.CLOUDINARY_URL;
  if (!url) throw new ApiError(500, "CONFIG", "CLOUDINARY_URL is not configured");
  const m = url.match(/^cloudinary:\/\/([^:]+):([^@]+)@(.+)$/);
  if (!m) throw new ApiError(500, "CONFIG", "CLOUDINARY_URL is malformed");
  return { apiKey: m[1], apiSecret: m[2], cloudName: m[3] };
}

export type CloudinaryUploadResult = {
  secureUrl: string;
  publicId: string;
  bytes: number;
  format: string;
};

// Signed server-side upload via the REST API — no SDK required.
export async function uploadToCloudinary(
  file: Buffer,
  fileName: string,
  folder = "mobiliar"
): Promise<CloudinaryUploadResult> {
  const { apiKey, apiSecret, cloudName } = getConfig();
  const timestamp = Math.floor(Date.now() / 1000);

  // Signature = sha1("folder=…&timestamp=…" + api_secret), params sorted alphabetically.
  const toSign = `folder=${folder}&timestamp=${timestamp}`;
  const signature = crypto.createHash("sha1").update(toSign + apiSecret).digest("hex");

  const form = new FormData();
  form.append("file", new Blob([new Uint8Array(file)]), fileName);
  form.append("api_key", apiKey);
  form.append("timestamp", String(timestamp));
  form.append("folder", folder);
  form.append("signature", signature);

  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`, {
    method: "POST",
    body: form,
  });
  const json = await res.json();
  if (!res.ok) {
    throw new ApiError(502, "UPLOAD_FAILED", json?.error?.message ?? "Upload to Cloudinary failed");
  }
  return {
    secureUrl: json.secure_url,
    publicId: json.public_id,
    bytes: json.bytes,
    format: json.format,
  };
}
