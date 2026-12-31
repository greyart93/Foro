"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  PRICE_RANGES,
  SORT_OPTIONS,
  TYPE_TABS,
  buildInventoryUrl,
  hasActiveFilters,
  type InventoryQuery,
} from "@/lib/inventory";
import { cn } from "@/lib/utils";

export function InventoryFilter({
  query,
  categories,
}: {
  query: InventoryQuery;
  categories: string[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [search, setSearch] = useState(query.q);

  useEffect(() => {
    setSearch(query.q);
  }, [query.q]);

  function navigate(next: Partial<InventoryQuery>) {
    const merged: InventoryQuery = { ...query, ...next };
    startTransition(() => {
      router.push(buildInventoryUrl(merged), { scroll: false });
    });
  }

  function submitSearch(event: React.FormEvent) {
    event.preventDefault();
    navigate({ q: search.trim() });
  }

  const active = hasActiveFilters(query);

  return (
    <div className="rounded-2xl border border-line bg-panel/80 p-2 text-fg backdrop-blur-xl">
      <div className="flex flex-col gap-2">
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          {/* Type tabs */}
          <div
            className="no-scrollbar flex gap-1 overflow-x-auto rounded-xl border border-line bg-ghost p-1.5"
            role="tablist"
            aria-label="Filter by type"
          >
            {TYPE_TABS.map((tab) => {
              const selected = query.type === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => navigate({ type: tab.value })}
                  className={cn(
                    "relative cursor-pointer rounded-lg px-4 py-2 text-[13px] font-medium whitespace-nowrap transition-all duration-300",
                    selected ? "bg-fg text-canvas" : "text-fog hover:bg-ghost-2 hover:text-fg",
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Search */}
          <form onSubmit={submitSearch} className="relative w-full lg:max-w-sm" role="search">
            <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-fog" />
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search model, type, brand…"
              aria-label="Search inventory"
              className="h-10 rounded-lg border-line-2 bg-ghost pr-24 pl-11 text-fg placeholder:text-fog/60 hover:border-line-2 focus:border-fg/40 focus:bg-ghost"
            />
            <button
              type="submit"
              className="absolute top-1/2 right-1 h-8 -translate-y-1/2 cursor-pointer rounded-md bg-fg px-3.5 text-xs font-semibold text-canvas transition hover:opacity-85"
            >
              Search
            </button>
          </form>
        </div>

        <div className="flex flex-col gap-3 px-1 pt-1 pb-1 sm:flex-row sm:items-center">
          <div className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-3">
            <Select value={query.category} onValueChange={(value) => navigate({ category: value })}>
              <SelectTrigger
                aria-label="Filter by category"
                className="h-10 rounded-lg border-line-2 bg-ghost text-fg hover:border-line-2 focus:border-fg/40"
              >
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={query.price} onValueChange={(value) => navigate({ price: value })}>
              <SelectTrigger
                aria-label="Filter by price"
                className="h-10 rounded-lg border-line-2 bg-ghost text-fg hover:border-line-2 focus:border-fg/40"
              >
                <SelectValue placeholder="Price" />
              </SelectTrigger>
              <SelectContent>
                {PRICE_RANGES.map((range) => (
                  <SelectItem key={range.value} value={range.value}>
                    {range.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={query.sort} onValueChange={(value) => navigate({ sort: value as InventoryQuery["sort"] })}>
              <SelectTrigger
                aria-label="Sort results"
                className="h-10 rounded-lg border-line-2 bg-ghost text-fg hover:border-line-2 focus:border-fg/40"
              >
                <SelectValue placeholder="Sort" />
              </SelectTrigger>
              <SelectContent>
                {SORT_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between gap-3 sm:justify-end">
            {pending ? (
              <span className="inline-flex items-center gap-2 text-xs text-fog">
                <Loader2 className="size-3.5 animate-spin text-fg" /> Updating
              </span>
            ) : null}
            {active ? (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  startTransition(() => router.push("/inventory", { scroll: false }));
                }}
                className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-line-2 px-4 text-xs font-medium text-fg transition hover:bg-ghost"
              >
                <X className="size-3.5" /> Clear filters
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
