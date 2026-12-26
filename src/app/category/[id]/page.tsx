"use client";

// ফাইলের জায়গা: app/category/[id]/page.tsx
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
// import Footer from "@/components/Footer";

type Value = string | number | null;

type Product = {
  id?: string | number;
  _id?: string;
  nameBn?: string;
  name_bn?: string;
  name?: string;
  today?: Value;
  price?: Value;
  yesterday?: Value;
  previousPrice?: Value;
  change?: { dir?: string; pct?: Value };
  unitBn?: string;
  unit?: string;
  category?: string;
  image?: string;
};

const API_URL = "https://openapi.programming-hero.com/api/bazardor/products";

const CATEGORIES = [
  { slug: "chal", name: "চাল", icon: "🍚" },
  { slug: "dal", name: "ডাল", icon: "🫘" },
  { slug: "tel", name: "তেল", icon: "🛢️" },
  { slug: "sobji", name: "সবজি", icon: "🥬" },
  { slug: "mach", name: "মাছ", icon: "🐟" },
  { slug: "mangsho", name: "মাংস", icon: "🍗" },
  { slug: "dim-dui", name: "ডিম-দুধ", icon: "🥛" },
  { slug: "mosla", name: "মসলা", icon: "🌶️" },
];

const UNITS: Record<string, string> = {
  kg: "প্রতি কেজি",
  litre: "প্রতি লিটার",
  dozen: "প্রতি ডজন",
  piece: "প্রতি পিস",
};

const getName = (p: Product) => p.nameBn || p.name_bn || p.name || "পণ্য";
const getPrice = (p: Product) => Number(p.today ?? p.price ?? 0);
const getUnit = (p: Product) =>
  p.unitBn || UNITS[p.unit ?? ""] || "প্রতি কেজি";

function getChange(p: Product): { dir: "up" | "down" | "flat"; pct: number } {
  const old = Number(p.yesterday ?? p.previousPrice ?? 0);
  const diff = old ? ((getPrice(p) - old) / old) * 100 : 0;
  const pct = Math.abs(Number(p.change?.pct ?? diff));
  const dir = p.change?.dir ?? (diff > 0 ? "up" : diff < 0 ? "down" : "flat");
  return { dir: dir === "up" || dir === "down" ? dir : "flat", pct };
}

const bn = (n: number, digits = 2) =>
  n.toLocaleString("bn-BD", { maximumFractionDigits: digits });

function Change({ product }: { product: Product }) {
  const { dir, pct } = getChange(product);
  const style = {
    up: "text-red-600 bg-red-50",
    down: "text-green-700 bg-green-50",
    flat: "text-gray-500 bg-gray-100",
  }[dir];
  const mark = { up: "▲", down: "▼", flat: "—" }[dir];

  return (
    <span className={`rounded-full px-2 py-1 text-xs font-semibold ${style}`}>
      {mark} {bn(pct, 1)}%
    </span>
  );
}

export default function CategoryPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data, isPending } = useSession();
  const userId = data?.user?.id;

  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading"
  );
  const [sort, setSort] = useState("default");

  useEffect(() => {
    if (!isPending && !userId) router.replace("/signin");
  }, [isPending, userId, router]);

  useEffect(() => {
    if (!userId) return;

    fetch(API_URL, { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.json();
      })
      .then((json) => {
        const list = [
          json,
          json?.data,
          json?.data?.products,
          json?.products,
        ].find(Array.isArray);
        setProducts(list ?? []);
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, [userId]);

  if (!userId) {
    return <p className="p-10 text-center text-green-700">Checking Login...</p>;
  }

  const category = CATEGORIES.find((c) => c.slug === id);
  const items = products.filter((p) => p.category === id);

  if (sort === "low") items.sort((a, b) => getPrice(a) - getPrice(b));
  if (sort === "high") items.sort((a, b) => getPrice(b) - getPrice(a));

  const box = "rounded-xl border border-gray-200 bg-white/70";

  return (
    <div className="flex min-h-screen flex-col bg-[#f1f6f1] text-gray-800">
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <div className={`${box} flex items-center gap-4 p-5`}>
          <span className="text-4xl">{category?.icon ?? "🛒"}</span>
          <div>
            <h1 className="text-2xl font-bold">
              {category?.name ?? "ক্যাটাগরি পাওয়া যায়নি"}
            </h1>
            <p className="text-sm text-gray-500">
              {status === "ready" && `${bn(items.length)}টি পণ্যের `}
              আজকের দাম ও পরিবর্তন
            </p>
          </div>
        </div>

        <div className={`${box} mt-4 flex justify-end p-4`}>
          <label className="flex items-center gap-2 text-sm text-gray-500">
            সাজান
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-gray-800"
            >
              <option value="default">ডিফল্ট</option>
              <option value="low">দাম: কম থেকে বেশি</option>
              <option value="high">দাম: বেশি থেকে কম</option>
            </select>
          </label>
        </div>

        <p className="my-4 text-sm text-gray-500">
          {status === "loading" && "পণ্য লোড হচ্ছে..."}
          {status === "error" && "ডাটা লোড করা যায়নি। পেজটি reload করুন।"}
          {status === "ready" &&
            `মোট ${bn(items.length)}টি পণ্য দেখানো হচ্ছে`}
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((p, i) => (
            <article key={p.id ?? p._id ?? i} className={`${box} p-4`}>
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-green-50 text-2xl">
                  {p.image ?? category?.icon}
                </span>
                <div>
                  <h2 className="font-bold">{getName(p)}</h2>
                  <p className="text-xs text-gray-500">{getUnit(p)}</p>
                </div>
              </div>

              <p className="mt-3 text-xs text-gray-500">আজকের দাম</p>
              <div className="flex items-center justify-between">
                <p className="text-sm">
                  <strong className="text-2xl">{bn(getPrice(p))}</strong> টাকা
                </p>
                <Change product={p} />
              </div>
            </article>
          ))}
        </div>
      </main>

      {/* <Footer /> */}
    </div>
  );
}