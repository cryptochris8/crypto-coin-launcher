"use client";

import { useState, useRef } from "react";
import { useStore } from "@/store/useStore";
import { VALIDATION, TOKEN_DEFAULTS, LAUNCH_STEPS } from "@/config/constants";
import { CoinMetadata, LaunchStep } from "@/types";
import { uploadToIPFS, uploadMetadataToIPFS } from "@/lib/ipfs";
import { createSolanaToken } from "@/lib/solana";
import { createBaseToken } from "@/lib/base";

export function CoinLauncherForm() {
  const { selectedChain, selectedNetwork, wallet, addLaunch, addToast, isLaunching, setIsLaunching } = useStore();

  const [formData, setFormData] = useState({
    name: "",
    symbol: "",
    description: "",
    supply: TOKEN_DEFAULTS[selectedChain].supply,
    decimals: TOKEN_DEFAULTS[selectedChain].decimals,
    website: "",
    twitter: "",
    telegram: "",
  });

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [currentSteps, setCurrentSteps] = useState<LaunchStep[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        addToast({ type: "error", title: "File too large", message: "Max size is 10MB" });
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onload = (e) => setImagePreview(e.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const updateStep = (stepId: number, status: LaunchStep["status"], message?: string) => {
    setCurrentSteps((prev) =>
      prev.map((step) =>
        step.id === stepId ? { ...step, status, message } : step
      )
    );
  };

  const validateForm = (): boolean => {
    if (!wallet.connected) {
      addToast({ type: "error", title: "Wallet not connected", message: "Please connect your wallet first" });
      return false;
    }
    if (!formData.name || formData.name.length < VALIDATION.name.minLength) {
      addToast({ type: "error", title: "Invalid name", message: `Name must be at least ${VALIDATION.name.minLength} characters` });
      return false;
    }
    if (!formData.symbol || formData.symbol.length < VALIDATION.symbol.minLength) {
      addToast({ type: "error", title: "Invalid symbol", message: `Symbol must be at least ${VALIDATION.symbol.minLength} characters` });
      return false;
    }
    if (!imageFile) {
      addToast({ type: "error", title: "Image required", message: "Please upload a token image" });
      return false;
    }
    return true;
  };

  const handleLaunch = async () => {
    if (!validateForm()) return;

    setIsLaunching(true);
    setCurrentSteps(LAUNCH_STEPS.map((s) => ({ ...s, status: "pending" })));

    try {
      // Step 1: Upload image to IPFS
      updateStep(1, "active");
      const imageResult = await uploadToIPFS(imageFile!);
      if (!imageResult.success) throw new Error("Failed to upload image");
      updateStep(1, "completed", `Image: ${imageResult.ipfsHash.slice(0, 12)}...`);

      // Step 2: Create and upload metadata
      updateStep(2, "active");
      const metadata: CoinMetadata = {
        name: formData.name,
        symbol: formData.symbol.toUpperCase(),
        description: formData.description || `${formData.name} - A community meme token`,
        image: imageResult.ipfsUri,
        website: formData.website || undefined,
        twitter: formData.twitter || undefined,
        telegram: formData.telegram || undefined,
      };
      const metadataResult = await uploadMetadataToIPFS(metadata);
      if (!metadataResult.success) throw new Error("Failed to upload metadata");
      updateStep(2, "completed", `Metadata: ${metadataResult.ipfsHash.slice(0, 12)}...`);

      // Step 3: Deploy token
      updateStep(3, "active");
      let deployResult;
      if (selectedChain === "solana") {
        deployResult = await createSolanaToken({
          metadata,
          metadataUri: metadataResult.ipfsUri,
          supply: formData.supply,
          decimals: formData.decimals,
          network: selectedNetwork,
        });
      } else {
        deployResult = await createBaseToken({
          metadata,
          metadataUri: metadataResult.ipfsUri,
          supply: formData.supply,
          decimals: formData.decimals,
          network: selectedNetwork,
        });
      }

      if (!deployResult.success) throw new Error(deployResult.error || "Deployment failed");
      updateStep(3, "completed", `Token: ${deployResult.tokenAddress?.slice(0, 12)}...`);

      // Step 4: Confirm
      updateStep(4, "active");
      updateStep(4, "completed", "Success!");

      // Add to history
      addLaunch({
        success: true,
        chain: selectedChain,
        tokenAddress: deployResult.tokenAddress!,
        transactionHash: deployResult.transactionHash!,
        metadataUri: metadataResult.ipfsUri,
        explorerUrl: deployResult.explorerUrl!,
        timestamp: new Date(),
      });

      addToast({
        type: "success",
        title: "Token Launched!",
        message: `${formData.name} is now live on ${selectedChain}`,
        duration: 10000,
      });

      // Reset form
      setFormData({
        name: "",
        symbol: "",
        description: "",
        supply: TOKEN_DEFAULTS[selectedChain].supply,
        decimals: TOKEN_DEFAULTS[selectedChain].decimals,
        website: "",
        twitter: "",
        telegram: "",
      });
      setImageFile(null);
      setImagePreview(null);
    } catch (error: any) {
      console.error("Launch error:", error);
      const failedStep = currentSteps.find((s) => s.status === "active");
      if (failedStep) {
        updateStep(failedStep.id, "error", error.message);
      }
      addToast({
        type: "error",
        title: "Launch Failed",
        message: error.message || "Something went wrong",
      });
    } finally {
      setIsLaunching(false);
    }
  };

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {/* Form Section */}
      <div className="card space-y-6">
        <h2 className="text-xl font-bold">Token Details</h2>

        {/* Image Upload */}
        <div>
          <label className="label">Token Image *</label>
          <div
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
              imagePreview
                ? "border-primary-500 bg-primary-500/10"
                : "border-gray-700 hover:border-gray-600"
            }`}
          >
            {imagePreview ? (
              <img
                src={imagePreview}
                alt="Preview"
                className="w-32 h-32 mx-auto rounded-xl object-cover"
              />
            ) : (
              <div className="text-gray-500">
                <svg className="w-12 h-12 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p>Click to upload image</p>
                <p className="text-xs mt-1">PNG, JPG, GIF up to 10MB</p>
              </div>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="hidden"
          />
        </div>

        {/* Name & Symbol */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Token Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="Doge Moon"
              maxLength={VALIDATION.name.maxLength}
              className="input"
            />
          </div>
          <div>
            <label className="label">Symbol *</label>
            <input
              type="text"
              name="symbol"
              value={formData.symbol}
              onChange={handleInputChange}
              placeholder="DMOON"
              maxLength={VALIDATION.symbol.maxLength}
              className="input uppercase"
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="label">Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            placeholder="Tell the world about your coin..."
            maxLength={VALIDATION.description.maxLength}
            rows={3}
            className="input resize-none"
          />
        </div>

        {/* Supply & Decimals */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Total Supply</label>
            <input
              type="number"
              name="supply"
              value={formData.supply}
              onChange={handleInputChange}
              min={VALIDATION.supply.min}
              max={VALIDATION.supply.max}
              className="input"
            />
          </div>
          <div>
            <label className="label">Decimals</label>
            <input
              type="number"
              name="decimals"
              value={formData.decimals}
              onChange={handleInputChange}
              min={0}
              max={18}
              className="input"
            />
          </div>
        </div>

        {/* Social Links */}
        <div className="space-y-4">
          <h3 className="text-sm font-medium text-gray-400">Social Links (Optional)</h3>
          <div className="grid grid-cols-1 gap-3">
            <input
              type="url"
              name="website"
              value={formData.website}
              onChange={handleInputChange}
              placeholder="https://yourwebsite.com"
              className="input"
            />
            <input
              type="text"
              name="twitter"
              value={formData.twitter}
              onChange={handleInputChange}
              placeholder="@twitter_handle"
              className="input"
            />
            <input
              type="text"
              name="telegram"
              value={formData.telegram}
              onChange={handleInputChange}
              placeholder="t.me/your_group"
              className="input"
            />
          </div>
        </div>
      </div>

      {/* Preview & Launch Section */}
      <div className="space-y-6">
        {/* Token Preview Card */}
        <div className="card">
          <h2 className="text-xl font-bold mb-4">Preview</h2>
          <div className="bg-dark-100 rounded-xl p-6 text-center">
            <div className="w-24 h-24 mx-auto mb-4 bg-dark-300 rounded-full overflow-hidden">
              {imagePreview ? (
                <img src={imagePreview} alt="Token" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-4xl">🪙</div>
              )}
            </div>
            <h3 className="text-xl font-bold">{formData.name || "Token Name"}</h3>
            <p className="text-primary-400 font-medium">${formData.symbol.toUpperCase() || "SYMBOL"}</p>
            <p className="text-gray-500 text-sm mt-2">
              {formData.description || "Your token description will appear here"}
            </p>
            <div className="mt-4 pt-4 border-t border-gray-800 text-sm text-gray-400">
              <p>Supply: {formData.supply.toLocaleString()}</p>
              <p>Chain: {selectedChain.toUpperCase()}</p>
            </div>
          </div>
        </div>

        {/* Launch Progress */}
        {currentSteps.length > 0 && (
          <div className="card">
            <h2 className="text-xl font-bold mb-4">Launch Progress</h2>
            <div className="space-y-3">
              {currentSteps.map((step) => (
                <div key={step.id} className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${
                    step.status === "completed" ? "bg-green-500" :
                    step.status === "active" ? "bg-primary-500 animate-pulse" :
                    step.status === "error" ? "bg-red-500" :
                    "bg-gray-700"
                  }`}>
                    {step.status === "completed" ? "✓" :
                     step.status === "error" ? "✗" :
                     step.status === "active" ? "..." :
                     step.id}
                  </div>
                  <div className="flex-1">
                    <p className={`font-medium ${
                      step.status === "completed" ? "text-green-400" :
                      step.status === "error" ? "text-red-400" :
                      step.status === "active" ? "text-white" :
                      "text-gray-500"
                    }`}>
                      {step.title}
                    </p>
                    {step.message && (
                      <p className="text-xs text-gray-500">{step.message}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Launch Button */}
        <button
          onClick={handleLaunch}
          disabled={isLaunching || !wallet.connected}
          className="w-full btn-primary py-4 text-lg flex items-center justify-center gap-2"
        >
          {isLaunching ? (
            <>
              <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Launching...
            </>
          ) : !wallet.connected ? (
            "Connect Wallet to Launch"
          ) : (
            <>
              🚀 Launch on {selectedChain.charAt(0).toUpperCase() + selectedChain.slice(1)}
            </>
          )}
        </button>

        {selectedNetwork === "devnet" && (
          <p className="text-center text-sm text-yellow-500">
            🧪 You're on {selectedChain === "base" ? "testnet" : "devnet"} - no real funds will be used
          </p>
        )}
      </div>
    </div>
  );
}
