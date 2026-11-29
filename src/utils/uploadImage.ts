export interface UploadImageResult {
  url: string;
  shortUrl: string;
  id: string;
}

interface UploadImageApiPayload {
  success?: boolean;
  message?: string;
  data?: {
    url: string;
    shortUrl: string;
    id: string;
  };
}

/**
 * Upload image to server and get shareable URL
 */
export const uploadImage = async (
  base64Image: string
): Promise<UploadImageResult> => {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";
  const appBase = (process.env.NEXT_PUBLIC_BASE_PATH || "").replace(/\/+$/, "");

  const baseUrl = apiUrl.replace(/\/+$/, "");
  const uploadUrl = baseUrl
    ? `${baseUrl}/upload-image.php`
    : `${appBase}/upload-image.php`;

  try {
    const response = await fetch(uploadUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ image: base64Image }),
    });

    // Read body ONCE
    const text = await response.text();

    let data: UploadImageApiPayload | null = null;
    try {
      data = text ? (JSON.parse(text) as UploadImageApiPayload) : null;
    } catch (error) {
      console.error("Error parsing response:", error);
      console.warn("Response is not valid JSON, raw text:", text.slice(0, 200));
    }

    if (!response.ok) {
      const messageFromJson = data?.message;
      const fallback =
        text && !messageFromJson
          ? `Server error: ${text.slice(0, 200)}`
          : `Upload failed with status ${response.status}`;

      throw new Error(messageFromJson || fallback);
    }

    if (!data?.success || !data.data) {
      throw new Error(data?.message || "Failed to upload image");
    }

    return {
      url: data.data.url,
      shortUrl: data.data.shortUrl,
      id: data.data.id,
    };
  } catch (error) {
    console.error("Error uploading image:", error);
    throw error;
  }
};