"use client";

import { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { API_URL } from "@/lib/api";

type TrainPassenger = {
  passenger_id: number;
  survived: number;
  pclass: number;
  name: string;
  gender: string;
  age: number | null;
  sib_sp: number;
  parch: number;
  ticket: string;
  fare: number;
  cabin: string | null;
  embarked: string | null;
};

const COLUMNS: { key: keyof TrainPassenger; label: string }[] = [
  { key: "passenger_id", label: "승객 번호" },
  { key: "survived", label: "생존 여부" },
  { key: "pclass", label: "객실 등급" },
  { key: "name", label: "이름" },
  { key: "gender", label: "성별" },
  { key: "age", label: "나이" },
  { key: "sib_sp", label: "형제·배우자 수" },
  { key: "parch", label: "부모·자녀 수" },
  { key: "ticket", label: "티켓 번호" },
  { key: "fare", label: "요금" },
  { key: "cabin", label: "객실 번호" },
  { key: "embarked", label: "탑승 항구" },
];

export default function TitanicSurvivedPage() {
  const [passengers, setPassengers] = useState<TrainPassenger[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API_URL}/titanic/survivors`)
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then((data: unknown) => {
        if (!Array.isArray(data)) throw new Error();
        setPassengers(data as TrainPassenger[]);
      })
      .catch(() => setError("백엔드에서 생존자 데이터를 불러오지 못했습니다."));
  }, []);

  return (
    <main className="mt-4 pb-6">
      {error && <p className="mb-4 text-sm text-destructive">{error}</p>}
      <Table>
        <TableHeader>
          <TableRow>
            {COLUMNS.map(({ key, label }) => (
              <TableHead key={key}>{label}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {passengers.map((passenger) => (
            <TableRow key={passenger.passenger_id}>
              {COLUMNS.map(({ key }) => (
                <TableCell key={key}>{passenger[key] ?? ""}</TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </main>
  );
}
