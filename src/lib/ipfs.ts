// ============================================
// IPFS UPLOAD UTILITIES (PINATA)
// ============================================

import { CoinMetadata, IPFSUploadResponse } from "@/types";
import { IPFS_CONFIG } from "@/config/constants";

const PINATA_API_URL = "https://api.pinata.cloud";

/**
 * Upload a file to IPFS via Pinata
 */
export async function uploadToIPFS(file: File): Promise<IPFSUploadResponse> {
  try {
    const formData = new FormData();
    formData.append("file", file);

    // Add pinata metadata
    const metadata = JSON.stringify({
      name: file.name,
      keyvalues: {
        type: "token-image",
        timestamp: Date.now().toString(),
      },
    });
    formData.append("pinataMetadata", metadata);

    const response = await fetch(`${PINATA_API_URL}/pinning/pinFileToIPFS`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.NEXT_PUBLIC_PINATA_JWT || ""}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Failed to upload to IPFS");
    }

    const data = await response.json();

    return {
      success: true,
      ipfsHash: data.IpfsHash,
      ipfsUri: `ipfs://${data.IpfsHash}`,
      gatewayUrl: `${IPFS_CONFIG.gateway}/${data.IpfsHash}`,
    };
  } catch (error: any) {
    console.error("IPFS upload error:", error);
    return {
      success: false,
      ipfsHash: "",
      ipfsUri: "",
      gatewayUrl: "",
    };
  }
}

/**
 * Upload token metadata JSON to IPFS
 */
export async function uploadMetadataToIPFS(
  metadata: CoinMetadata
): Promise<IPFSUploadResponse> {
  try {
    // Format metadata for token standards
    const tokenMetadata = {
      name: metadata.name,
      symbol: metadata.symbol,
      description: metadata.description,
      image: metadata.image,
      external_url: metadata.externalUrl || metadata.website || "",
      attributes: [],
      properties: {
        category: "fungible",
        creators: [],
      },
      // Social links
      ...(metadata.twitter && { twitter: metadata.twitter }),
      ...(metadata.telegram && { telegram: metadata.telegram }),
      ...(metadata.discord && { discord: metadata.discord }),
      ...(metadata.website && { website: metadata.website }),
    };

    const response = await fetch(`${PINATA_API_URL}/pinning/pinJSONToIPFS`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.NEXT_PUBLIC_PINATA_JWT || ""}`,
      },
      body: JSON.stringify({
        pinataContent: tokenMetadata,
        pinataMetadata: {
          name: `${metadata.symbol}-metadata.json`,
          keyvalues: {
            type: "token-metadata",
            symbol: metadata.symbol,
            timestamp: Date.now().toString(),
          },
        },
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || "Failed to upload metadata to IPFS");
    }

    const data = await response.json();

    return {
      success: true,
      ipfsHash: data.IpfsHash,
      ipfsUri: `ipfs://${data.IpfsHash}`,
      gatewayUrl: `${IPFS_CONFIG.gateway}/${data.IpfsHash}`,
    };
  } catch (error: any) {
    console.error("Metadata upload error:", error);
    return {
      success: false,
      ipfsHash: "",
      ipfsUri: "",
      gatewayUrl: "",
    };
  }
}

/**
 * Fetch content from IPFS
 */
export async function fetchFromIPFS<T>(ipfsHash: string): Promise<T | null> {
  try {
    const response = await fetch(`${IPFS_CONFIG.gateway}/${ipfsHash}`);
    if (!response.ok) throw new Error("Failed to fetch from IPFS");
    return await response.json();
  } catch (error) {
    console.error("IPFS fetch error:", error);
    return null;
  }
}

/**
 * Get gateway URL for an IPFS hash
 */
export function getIPFSGatewayUrl(ipfsUri: string): string {
  if (ipfsUri.startsWith("ipfs://")) {
    const hash = ipfsUri.replace("ipfs://", "");
    return `${IPFS_CONFIG.gateway}/${hash}`;
  }
  return ipfsUri;
}
