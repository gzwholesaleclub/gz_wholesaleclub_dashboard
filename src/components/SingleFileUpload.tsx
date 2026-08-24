import { useRef, useState } from "react";
import { Upload, X, FileIcon } from "lucide-react";
import { supabase } from "../lib/supabase";

interface SingleFileUploadProps {
  value?: string | null;
  onChange: (url: string | null) => void;
  accept?: string;
  label?: string;
  bucket: string;
  folder?: string;
  className?: string;
  error?: string;
}

export default function SingleFileUpload({
  value = null,
  onChange,
  accept = "application/pdf,image/*",
  label = "Upload File",
  bucket,
  folder = "uploads",
  className = "",
  error,
}: SingleFileUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const triggerInput = () => fileInputRef.current?.click();

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (accept) {
      const acceptedTypes = accept.split(',').map((t) => t.trim().toLowerCase());
      const fileType = file.type.toLowerCase();
      const fileName = file.name.toLowerCase();

      const isValid = acceptedTypes.some((type) => {
        if (type.endsWith('/*')) {
          return fileType.startsWith(type.replace('/*', '/'));
        }
        if (type.startsWith('.')) {
          return fileName.endsWith(type);
        }
        return fileType === type;
      });

      if (!isValid) {
        alert(`Invalid file type. Accepted types: ${accept}`);
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }
    }

    setUploading(true);

    try {
      const ext = file.name.split(".").pop();
      const fileName = `${crypto.randomUUID()}.${ext}`;
      const filePath = `${folder}/${fileName}`;

      const { error } = await supabase.storage.from(bucket).upload(filePath, file);
      if (error) throw error;

      const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);

      // return ONLY the URL
      onChange(data.publicUrl);

    } catch (err) {
      console.error("Upload error:", err);
    } finally {
      setUploading(false);
    }
  };

  const removeFile = async () => {
    if (!value) return;

    const URLparts = value.split("/");
    const path = URLparts.slice(-3).join("/"); // Supabase public URL → path

    await supabase.storage.from(bucket).remove([path]);
    onChange(null);
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}

      <input
        data-testid="file-upload"
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={handleFile}
        className="hidden"
      />

      {!value ? (
        <button
          type="button"
          onClick={triggerInput}
          disabled={uploading}
          className={`w-full flex items-center justify-center gap-2 rounded-md border border-dashed border-gray-300 px-3 py-2 text-xs font-medium text-gray-600 bg-white shadow-sm transition ${uploading
              ? "opacity-60 cursor-not-allowed"
              : "hover:border-blue-500 hover:bg-blue-50"
            }`}
        >
          <Upload className="w-4 h-4 text-gray-400" />
          <span>{uploading ? "Uploading..." : "Choose file"}</span>
        </button>
      ) : (
        <div className="flex items-center justify-between rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            {value.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
              <img src={value} className="h-7 w-7 flex-shrink-0 rounded object-cover" />
            ) : (
              <FileIcon className="h-4 w-4 flex-shrink-0 text-gray-500" />
            )}

            <a
              href={value}
              target="_blank"
              rel="noopener noreferrer"
              className="truncate text-blue-600 hover:underline"
            >
              View file
            </a>
          </div>

          <button
            type="button"
            onClick={removeFile}
            className="ml-2 inline-flex h-6 w-6 items-center justify-center rounded-full text-gray-400 hover:bg-red-50 hover:text-red-500 transition"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}