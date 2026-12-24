import { useRef, useState } from "react";
import { ChevronDown, ChevronUp, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "../../lib/supabase";
import { MAX_PRODUCT_IMAGES } from "./productImages";

interface ProductImagesUploadProps {
  value: string[];
  onChange: (urls: string[]) => void;
  onUploaded: (urls: string[]) => void;
  onUploadingChange: (uploading: boolean) => void;
  error?: string;
}

export default function ProductImagesUpload({
  value,
  onChange,
  onUploaded,
  onUploadingChange,
  error,
}: ProductImagesUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const remaining = MAX_PRODUCT_IMAGES - value.length;

  const setBusy = (busy: boolean) => {
    setUploading(busy);
    onUploadingChange(busy);
  };

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    e.target.value = ""; // allow picking the same file again

    const images = selected.filter((file) => file.type.startsWith("image/"));
    if (images.length < selected.length) toast.error("Only image files can be added");
    if (images.length > remaining) {
      toast.error(`A product can have at most ${MAX_PRODUCT_IMAGES} images`);
    }

    const files = images.slice(0, remaining);
    if (files.length === 0) return;

    setBusy(true);
    const uploaded: string[] = [];
    for (const file of files) {
      const path = `product/${crypto.randomUUID()}.${file.name.split(".").pop()}`;
      const { error } = await supabase.storage.from("images").upload(path, file);
      if (error) {
        console.error("Upload error:", error);
        toast.error(`Could not upload ${file.name}`);
        continue;
      }
      uploaded.push(supabase.storage.from("images").getPublicUrl(path).data.publicUrl);
    }
    if (uploaded.length > 0) onUploaded(uploaded);
    setBusy(false);
  };

  const move = (index: number, step: -1 | 1) => {
    const next = [...value];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    onChange(next);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="block text-sm font-medium text-gray-700">Product Images</span>
        <span className="text-xs text-gray-400">
          {value.length}/{MAX_PRODUCT_IMAGES}
        </span>
      </div>

      <input
        data-testid="file-upload"
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={handleFiles}
        className="hidden"
      />

      {value.map((url, index) => (
        <div
          key={url}
          className="flex items-center justify-between gap-2 rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-xs"
        >
          <a href={url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 min-w-0">
            <img src={url} alt={`Product image ${index + 1}`} className="h-10 w-10 flex-shrink-0 rounded object-cover" />
            <span className="truncate text-gray-600">
              {index === 0 ? "Cover image" : `Image ${index + 1}`}
            </span>
          </a>

          <div className="flex items-center">
            <Button type="button" variant="ghost" size="icon" className="h-7 w-7" aria-label="Move image up" disabled={index === 0} onClick={() => move(index, -1)}>
              <ChevronUp className="h-4 w-4" />
            </Button>
            <Button type="button" variant="ghost" size="icon" className="h-7 w-7" aria-label="Move image down" disabled={index === value.length - 1} onClick={() => move(index, 1)}>
              <ChevronDown className="h-4 w-4" />
            </Button>
            <Button type="button" variant="ghost" size="icon" className="h-7 w-7 hover:text-red-500" aria-label="Remove image" onClick={() => onChange(value.filter((item) => item !== url))}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      ))}

      {remaining > 0 && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="w-full flex items-center justify-center gap-2 rounded-md border border-dashed border-gray-300 px-3 py-2 text-xs font-medium text-gray-600 bg-white shadow-sm transition hover:border-blue-500 hover:bg-blue-50 disabled:opacity-60 disabled:cursor-not-allowed"
        >
          <Upload className="w-4 h-4 text-gray-400" />
          <span>{uploading ? "Uploading..." : "Add images"}</span>
        </button>
      )}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
