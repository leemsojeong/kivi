"use client";

import { useRef, useState, type DragEvent } from "react";
import { FileSpreadsheet, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { API_URL } from "@/lib/api";

type ColumnProfile = {
  name: string;
  data_type: string;
  missing_count: number;
  unique_count: number;
  min_value: number | null;
  mean_value: number | null;
  max_value: number | null;
  outlier_count: number | null;
};

type FileProfile = {
  header_rows: number[];
  row_count: number;
  column_count: number;
  duplicate_row_count: number;
  suspected_total_rows: number[];
  suspected_memo_rows: number[];
  columns: ColumnProfile[];
};

type UploadedFile = {
  file_name: string;
  size: number;
  profile: FileProfile;
};

type UploadResult = {
  files: UploadedFile[];
};

function formatSize(size: number) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / 1024 / 1024).toFixed(1)} MB`;
}

function formatNumber(value: number | null) {
  return value === null ? "—" : value.toLocaleString("ko-KR", { maximumFractionDigits: 1 });
}

function formatRows(rows: number[]) {
  return `${rows.join(", ")}행`;
}

function FileProfileView({ profile }: { profile: FileProfile }) {
  const excludedRows = [...profile.suspected_total_rows, ...profile.suspected_memo_rows];

  return (
    <div className="mt-3 flex flex-col gap-3">
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <li>헤더: {formatRows(profile.header_rows)}</li>
        <li>
          데이터: {profile.row_count}행 × {profile.column_count}열
        </li>
        <li>중복 행: {profile.duplicate_row_count}개</li>
        {profile.suspected_total_rows.length > 0 && (
          <li className="text-amber-500">합계 행 의심: {formatRows(profile.suspected_total_rows)}</li>
        )}
        {profile.suspected_memo_rows.length > 0 && (
          <li className="text-amber-500">메모 행 의심: {formatRows(profile.suspected_memo_rows)}</li>
        )}
      </ul>
      {excludedRows.length > 0 && (
        <p className="text-xs text-muted-foreground">
          합계·메모 의심 행은 원본에서 지우지 않고, 아래 통계 계산에서만 제외했습니다.
        </p>
      )}
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>컬럼</TableHead>
            <TableHead>타입</TableHead>
            <TableHead className="text-right">결측치</TableHead>
            <TableHead className="text-right">고유값</TableHead>
            <TableHead className="text-right">최소</TableHead>
            <TableHead className="text-right">평균</TableHead>
            <TableHead className="text-right">최대</TableHead>
            <TableHead className="text-right">이상치</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {profile.columns.map((column) => (
            <TableRow key={column.name}>
              <TableCell>{column.name}</TableCell>
              <TableCell>{column.data_type === "number" ? "숫자" : "문자"}</TableCell>
              <TableCell className="text-right">{column.missing_count}</TableCell>
              <TableCell className="text-right">{column.unique_count}</TableCell>
              <TableCell className="text-right">{formatNumber(column.min_value)}</TableCell>
              <TableCell className="text-right">{formatNumber(column.mean_value)}</TableCell>
              <TableCell className="text-right">{formatNumber(column.max_value)}</TableCell>
              <TableCell className="text-right">{column.outlier_count ?? "—"}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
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
          <h2 className="text-sm font-semibold">업로드 완료 · 데이터 프로파일링</h2>
          <ul className="mt-2 flex flex-col gap-6">
            {uploadedFiles.map(({ file_name, size, profile }) => (
              <li key={file_name}>
                <div className="flex items-center gap-2 text-sm">
                  <FileSpreadsheet className="size-4 text-emerald-600" />
                  <span>{file_name}</span>
                  <span className="text-muted-foreground">({formatSize(size)})</span>
                </div>
                <FileProfileView profile={profile} />
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
