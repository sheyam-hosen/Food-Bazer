"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";

type Product = {
  id: number;
  nameBn: string;
  image: string;
  unit: string;
  today: number;
  yesterday: number;
  change: { dir: "up" | "down" | "flat"; pct: number };
};

const API_URL = "https://openapi.programming-hero.com/api/bazardor/products";

const UNITS: Record<string, string> = {
  kg: "প্রতি কেজি",
  litre: "প্রতি লিটার",
  dozen: "প্রতি ডজন",
  piece: "প্রতি পিস",
};

const getUnit = (p: Product) => UNITS[p.unit] ?? p.unit;

const bn = (n: number) => n.toLocaleString("bn-BD", { maximumFractionDigits: 2 });

const BADGE = {
  up: "bg-[#fff4f3] text-[#d34b4b]",
  down: "bg-[#eff9f2] text-[#20965b]",
  flat: "bg-gray-100 text-gray-500",
};

function badgeText({ change }: Product) {
  if (change.dir === "flat") return "অপরিবর্তিত";
  return `${change.dir === "up" ? "▲" : "▼"} ${bn(Math.abs(change.pct))}%`;
}

function ProductCard({ product: p, onClick }: { product: Product; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-[100px] w-full items-center gap-3 rounded-xl border border-[#e5ece7] bg-[#fcfefd] p-3 text-left shadow-[0_2px_8px_rgba(25,60,40,0.035)] transition-all duration-200 hover:-translate-y-0.5 hover:border-green-200 hover:shadow-md"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f2f7f3] text-2xl sm:h-12 sm:w-12 sm:text-3xl">
        {p.image}
      </span>

      <div className="min-w-0 flex-1">
        <h3 className="truncate text-xs font-bold text-[#27352d] sm:text-sm">{p.nameBn}</h3>
        <p className="mt-0.5 text-[10px] text-gray-500 sm:text-[11px]">{getUnit(p)}</p>

        <div className="mt-3 flex items-end justify-between gap-2">
          <div>
            <p className="text-[9px] text-gray-500 sm:text-[10px]">আজকের দাম</p>
            <p className="mt-0.5 text-sm font-extrabold text-[#26352c] sm:text-base">{bn(p.today)} টাকা</p>
          </div>
          <span className={`shrink-0 rounded-full px-2 py-1 text-[9px] font-bold sm:text-[10px] ${BADGE[p.change.dir]}`}>
            {badgeText(p)}
          </span>
        </div>
      </div>
    </button>
  );
}

function ProductSection({
  id,
  title,
  subtitle,
  products,
  onSelect,
}: {
  id: string;
  title: string;
  subtitle: string;
  products: Product[];
  onSelect: (p: Product) => void;
}) {
  return (
    <section id={id} className="mb-9 scroll-mt-24">
      <h2 className="text-lg font-extrabold text-[#26352c] sm:text-xl">{title}</h2>
      <p className="mb-4 mt-1 text-xs text-gray-500 sm:text-sm">{subtitle}</p>

      {products.length === 0 ? (
        <p className="rounded-xl border border-[#e5ece7] bg-white p-8 text-center text-sm text-gray-500">
          এই বিভাগে কোনো পণ্য পাওয়া যায়নি।
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} onClick={() => onSelect(p)} />
          ))}
        </div>
      )}
    </section>
  );
}

export default function Home() {
  const router = useRouter();
  const { data, isPending } = useSession();
  const userId = data?.user?.id;

  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!isPending && !userId) router.replace("/signin");
  }, [isPending, userId, router]);

  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();

    fetch(API_URL, { cache: "no-store", signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.json();
      })
      .then((list: Product[]) => {
        setProducts(list);
        setStatus("ready");
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus("error");
      });

    return () => controller.abort();
  }, [userId, reloadKey]);

  if (!userId || status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f1f6f2]">
        <p className="font-bold text-green-700">
          {!userId ? "Checking Login..." : "বাজারদরের তথ্য লোড হচ্ছে..."}
        </p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#f1f6f2]">
      <div className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-7 lg:px-8">
        <section className="mb-8 flex items-center justify-between gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-green-100 to-emerald-50 p-5 sm:p-10">
          <div>
            <span className="rounded-full bg-white px-3 py-2 text-xs font-bold text-green-700">
              🛒 বাংলাদেশের বাজার দর
            </span>
            <h1 className="mt-4 text-xl font-extrabold leading-tight text-green-900 sm:text-4xl">
              প্রতিদিনের বাজারের
              <br />
              সঠিক দাম জানুন
            </h1>
            <p className="mt-3 text-xs text-gray-600 sm:text-sm">নিত্যপ্রয়োজনীয় পণ্যের বাজারদর এক জায়গায়।</p>
            <a
              href="#all-products"
              className="mt-4 inline-block rounded-lg bg-green-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-green-800 sm:px-5 sm:py-3 sm:text-sm"
            >
              সব পণ্য দেখুন →
            </a>
          </div>
          <div className="text-5xl sm:text-8xl">🧺</div>
        </section>

        {status === "error" ? (
          <div className="rounded-2xl bg-white p-10 text-center">
            <p className="text-4xl">⚠️</p>
            <h2 className="mt-3 font-bold text-red-600">ডাটা লোড করা যায়নি</h2>
            <button
              type="button"
              onClick={() => {
                setStatus("loading");
                setReloadKey((k) => k + 1);
              }}
              className="mt-4 rounded-lg bg-green-700 px-5 py-2 text-sm font-bold text-white hover:bg-green-800"
            >
              আবার চেষ্টা করুন
            </button>
          </div>
        ) : (
          <>
            <ProductSection
              id="price-increased"
              title="▲ আজ দাম বেড়েছে"
              subtitle="আজ যেসব পণ্যের দাম বেড়েছে"
              products={products.filter((p) => p.change.dir === "up").slice(0, 6)}
              onSelect={(p) => router.push(`/product/${p.id}`)}
            />
            <ProductSection
              id="price-decreased"
              title="▼ আজ দাম কমেছে"
              subtitle="আজ যেসব পণ্যের দাম কমেছে"
              products={products.filter((p) => p.change.dir === "down").slice(0, 6)}
              onSelect={(p) => router.push(`/product/${p.id}`)}
            />
            <ProductSection
              id="all-products"
              title="সব ক্যাটাগরির বাজারদর"
              subtitle="প্রতিটি পণ্যের আলাদা বাজারদর"
              products={products}
              onSelect={(p) => router.push(`/product/${p.id}`)}
            />
          </>
        )}

        <footer className="mt-10 border-t border-gray-200 py-7 text-center">
          <h3 className="font-extrabold text-green-800">🛒 বাজার দর</h3>
          <p className="mt-2 text-xs text-gray-500">প্রতিদিনের বাজারের দাম জানুন এক জায়গায়।</p>
          <p className="mt-3 text-xs text-gray-400">© {new Date().getFullYear()} বাজার দর।</p>
        </footer>
      </div>
    </main>
  );
}