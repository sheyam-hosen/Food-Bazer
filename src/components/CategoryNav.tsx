"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const categories = [
  { name: "চাল", slug: "chal", icon: "🍚" },
  { name: "ডাল", slug: "dal", icon: "🫘" },
  { name: "তেল", slug: "tel", icon: "🛢️" },
  { name: "সবজি", slug: "sobji", icon: "🥬" },
  { name: "মাছ", slug: "mach", icon: "🐟" },
  { name: "মাংস", slug: "mangsho", icon: "🍗" },
  { name: "ডিম-দুধ", slug: "dim-dui", icon: "🥛" },
  { name: "মসলা", slug: "mosla", icon: "🌶️" },
];

export default function CategoryNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="পণ্যের ক্যাটাগরি"
      className="border-b border-gray-200 bg-gray-50"
    >
      <ul className="mx-auto flex max-w-6xl items-center gap-8 overflow-x-auto px-6 py-3">
        {categories.map((cat) => {
          const href = `/category/${cat.slug}`;
          const active = pathname === href;

          return (
            <li key={cat.slug} className="shrink-0">
              <Link
                href={href}
                className={`flex items-center gap-1.5 text-sm font-medium transition hover:text-green-700 ${
                  active ? "text-green-700" : "text-gray-800"
                }`}
              >
                <span className="text-base leading-none">{cat.icon}</span>
                {cat.name}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}