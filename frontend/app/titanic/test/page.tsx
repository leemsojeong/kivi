import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const COLUMNS = [
  "승객 번호",
  "객실 등급",
  "이름",
  "성별",
  "나이",
  "형제·배우자 수",
  "부모·자녀 수",
  "티켓 번호",
  "요금",
  "객실 번호",
  "탑승 항구",
];

export default function TitanicTestPage() {
  return (
    <main className="mt-4 pb-6">
      <Table>
        <TableHeader>
          <TableRow>
            {COLUMNS.map((column) => (
              <TableHead key={column}>{column}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody />
      </Table>
    </main>
  );
}
