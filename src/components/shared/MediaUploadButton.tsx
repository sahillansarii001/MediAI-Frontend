"use client";

import { useState, useRef } from "react";
import { X, ImageIcon, Loader2 } from "lucide-react";
import apiClient from "@/lib/apiClient";

const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;

export default function MediaUploadButton({ onUpload, onClear }) {
  const [previewUrl, setPreviewUrl] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef(null);

  const handleFileChange = async (event) => {
    const selectedFile = event.target.files[0];
    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      setErrorMessage("Only image files are supported");
      return;
    }

    if (selectedFile.size > MAX_IMAGE_SIZE_BYTES) {
      setErrorMessage("File size exceeds 10 MB limit");
      return;
    }

    setErrorMessage("");
    setUploadProgress(0);
    setPreviewUrl(URL.createObjectURL(selectedFile));

    const formData = new FormData();
    formData.append("image", selectedFile);

    setIsUploading(true);
    try {
      const response = await apiClient.post("/ai/upload-symptom-image", formData, {
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            setUploadProgress(Math.round((progressEvent.loaded / progressEvent.total) * 100));
          }
        },
      });

      if (response.data.success) {
        onUpload(response.data.data.url);
      } else {
        setErrorMessage(response.data.message || "Upload failed");
        setPreviewUrl(null);
      }
    } catch (error) {
      setErrorMessage(error.response?.data?.message || error.message || "Upload failed");
      setPreviewUrl(null);
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const clearImage = () => {
    setPreviewUrl(null);
    setErrorMessage("");
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (onClear) onClear();
  };

  return (
    <div className="flex items-center gap-2">
      <label
        className={`cursor-pointer flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium shadow-sm transition-all ${
          isUploading
            ? "bg-blue-400 cursor-not-allowed text-white"
            : "bg-blue-600 hover:bg-blue-700 text-white"
        }`}
      >
        {isUploading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>{uploadProgress > 0 ? `${uploadProgress}%` : "Uploading..."}</span>
          </>
        ) : (
          <>
            <ImageIcon className="h-4 w-4" />
            <span>Image</span>
          </>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
          disabled={isUploading}
        />
      </label>

      {previewUrl && !isUploading && (
        <div className="relative w-10 h-10 rounded-md overflow-hidden border border-slate-200 shadow-sm shrink-0">
          <img src={previewUrl} alt="preview" className="object-cover w-full h-full" />
          <button
            onClick={clearImage}
            className="absolute top-0 right-0 bg-black/60 text-white rounded-bl-md p-0.5 hover:bg-black/80"
            title="Remove image"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      {errorMessage && (
        <span className="text-red-600 text-xs max-w-37.5 leading-tight">{errorMessage}</span>
      )}
    </div>
  );
}
