"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
// import Footer from "@/components/Footer";

type Market = { market: string; division: string; min: number; max: number };

type Product = {
  id: number;
  nameBn: string;
  category: string;
  categoryNameBn: string;
  image: string;
  unit: string;
  today: number;
  yesterday: number;
  change: { dir: "up" | "down" | "flat"; pct: number };
  markets: Market[];
};

const API_URL = "https://openapi.programming-hero.com/api/bazardor/products";

const UNITS: Record<string, string> = {
  kg: "কেজি",
  litre: "লিটার",
  dozen: "ডজন",
  piece: "পিস",
};

const bn = (n: number) => n.toLocaleString("bn-BD", { maximumFractionDigits: 2 });
const avg = (m: Market) => (m.min + m.max) / 2;
const box = "rounded-2xl border border-gray-200 bg-white/70 p-4";

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data, isPending } = useSession();
  const userId = data?.user?.id;
  const [products, setProducts] = useState<Product[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!isPending && !userId) router.replace("/signin");
  }, [isPending, userId, router]);

  useEffect(() => {
    if (!userId) return;
    fetch(API_URL)
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.json();
      })
      .then(setProducts)
      .catch(() => setError(true));
  }, [userId]);

  if (error) return <p className="p-10 text-center">ডাটা লোড করা যায়নি।</p>;
  if (!products) return <p className="p-10 text-center">লোড হচ্ছে...</p>;

  const p = products.find((item) => String(item.id) === id);
  if (!p) return <p className="p-10 text-center">পণ্য পাওয়া যায়নি।</p>;

  const unit = UNITS[p.unit] ?? p.unit;
  const diff = p.today - p.yesterday;
  const min = Math.min(...p.markets.map((m) => m.min));
  const max = Math.max(...p.markets.map((m) => m.max));
  const markets = [...p.markets].sort((a, b) => avg(a) - avg(b));
  const color = diff > 0 ? "text-red-600" : diff < 0 ? "text-green-700" : "text-gray-500";

  const summary = [
    { label: "সর্বনিম্ন দাম", value: min, note: "সবচেয়ে কম দামের বাজার", color: "text-green-700" },
    { label: "সর্বাধিক দাম", value: max, note: "সবচেয়ে বেশি দামের বাজার", color: "text-red-600" },
    { label: "গড় দাম", value: (min + max) / 2, note: `প্রতি ${unit}-এর হিসাবে`, color: "text-green-700" },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#f1f6f2] text-gray-800">
      <main className="mx-auto w-full max-w-6xl flex-1 space-y-4 px-4 py-6">
        <div className="flex gap-2 text-sm text-gray-500">
          <Link href="/">হোম</Link> ›
          <Link href={`/category/${p.category}`}>{p.categoryNameBn}</Link> ›
          <span>{p.nameBn}</span>
        </div>

        <section className={`${box} flex flex-wrap items-center justify-between gap-4`}>
          <div className="flex items-center gap-4">
            <span className="rounded-xl bg-green-50 p-4 text-4xl">{p.image}</span>
            <div>
              <h1 className="text-2xl font-bold">{p.nameBn}</h1>
              <p className="text-sm text-gray-500">প্রতি {unit} · {p.categoryNameBn}</p>
              <p className="mt-2 text-sm">
                {diff === 0
                  ? "গতকালের তুলনায় আজ দাম অপরিবর্তিত"
                  : `গতকালের তুলনায় আজ দাম ${diff > 0 ? "বেড়েছে" : "কমেছে"} · ${bn(Math.abs(diff))} টাকা`}
              </p>
            </div>
          </div>
          <div className="rounded-xl bg-green-50 px-6 py-3 text-center">
            <p className="text-xs text-gray-500">আজকের দাম</p>
            <p className="text-3xl font-bold">{bn(p.today)}</p>
            <p className="text-xs">টাকা / {unit}</p>
            <p className={`text-sm font-semibold ${color}`}>
              {diff > 0 ? "▲" : diff < 0 ? "▼" : "—"} {bn(Math.abs(p.change.pct))}%
            </p>
          </div>
        </section>

        <section className={box}>
          <h2 className="mb-3 font-bold">দামের সারসংক্ষেপ</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {summary.map((s) => (
              <div key={s.label} className="rounded-xl border border-gray-200 p-3">
                <p className="text-xs text-gray-500">{s.label}</p>
                <p className={`text-xl font-bold ${s.color}`}>{bn(s.value)} টাকা</p>
                <p className="text-xs text-gray-500">{s.note}</p>
              </div>
            ))}
          </div>

          <h2 className="mb-3 mt-6 font-bold">বাজারভিত্তিক আজকের দাম</h2>
          <div className="overflow-x-auto rounded-xl border border-gray-200">
            <table className="w-full whitespace-nowrap text-sm">
              <thead className="bg-green-50 text-gray-500">
                <tr>
                  <th className="p-3 text-left">বাজার</th>
                  <th className="p-3 text-left">বিভাগ</th>
                  <th className="p-3 text-right">সর্বনিম্ন</th>
                  <th className="p-3 text-right">সর্বাধিক</th>
                  <th className="p-3 text-right">গড়</th>
                </tr>
              </thead>
              <tbody>
                {markets.map((m) => (
                  <tr key={m.market} className="border-t border-gray-200 even:bg-green-50/50">
                    <td className="p-3">{m.market}</td>
                    <td className="p-3">{m.division}</td>
                    <td className="p-3 text-right">{bn(m.min)} টাকা</td>
                    <td className="p-3 text-right">{bn(m.max)} টাকা</td>
                    <td className="p-3 text-right font-bold">{bn(avg(m))} টাকা</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
      {/* <Footer /> */}
    </div>
  );
}