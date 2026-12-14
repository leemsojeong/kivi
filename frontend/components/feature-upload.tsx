"use client";

import { useRef, useState, type DragEvent } from "react";
import { FileSpreadsheet, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { API_URL } from "@/lib/api";

type UploadedFile = {
  file_name: string;
  size: number;
};

type UploadResult = {
  files: UploadedFile[];
};

function formatSize(size: number) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / 1024 / 1024).toFixed(1)} MB`;
}

export function FeatureUpload() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);

  async function upload(files: File[]) {
    if (files.length === 0) return;
    setUploading(true);
    setError("");
    try {
      const formData = new FormData();
      files.forEach((file) => formData.append("files", file));
      const response = await fetch(`${API_URL}/feature/upload`, {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(typeof data?.detail === "string" ? data.detail : "업로드에 실패했습니다.");
      }
      setUploadedFiles((data as UploadResult).files);
    } catch (uploadError) {
      setUploadedFiles([]);
      setError(
        uploadError instanceof Error && uploadError.message
          ? uploadError.message
          : "업로드에 실패했습니다. 백엔드 연결을 확인하세요."
      );
    } finally {
      setUploading(false);
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    upload(Array.from(event.dataTransfer.files));
  }

  return (
    <section aria-label="데이터 업로드" className="mt-4">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-14 text-center transition-colors ${
          dragging ? "border-primary bg-primary/5" : "border-border bg-background/40"
        }`}
      >
        <Upload className="size-10 text-muted-foreground" strokeWidth={1.5} />
        <div>
          <p className="font-medium">
            {uploading ? "업로드 중..." : "CSV, XLSX, XLS 파일을 여기에 끌어다 놓으세요"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">여러 파일을 한 번에 올릴 수 있습니다.</p>
        </div>
        <Button
          type="button"
          variant="outline"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          파일 선택
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept=".csv,.xlsx,.xls"
          multiple
          hidden
          onChange={(event) => {
            upload(Array.from(event.target.files ?? []));
            event.target.value = "";
          }}
        />
      </div>

      {error && <p className="mt-3 text-sm text-destructive">{error}</p>}

      {uploadedFiles.length > 0 && (
        <div className="mt-4 rounded-xl border border-border p-4">
          <h2 className="text-sm font-semibold">업로드 완료</h2>
          <ul className="mt-2 flex flex-col gap-2">
            {uploadedFiles.map(({ file_name, size }) => (
              <li key={file_name} className="flex items-center gap-2 text-sm">
                <FileSpreadsheet className="size-4 text-emerald-600" />
                <span>{file_name}</span>
                <span className="text-muted-foreground">({formatSize(size)})</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
