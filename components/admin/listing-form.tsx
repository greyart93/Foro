"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, Plus, Save, Trash2, Upload, X } from "lucide-react";
import { saveListing } from "@/app/actions/admin";
import { SmartImage } from "@/components/site/smart-image";
import { Button, buttonVariants } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn, slugify } from "@/lib/utils";
import type { ListingDTO, ListingStatusValue, ListingTypeValue } from "@/lib/types";
import type { ListingInput } from "@/lib/validations";

interface FormState {
  title: string;
  slug: string;
  type: ListingTypeValue;
  category: string;
  tagline: string;
  brand: string;
  model: string;
  year: string;
  condition: string;
  price: string;
  compareAtPrice: string;
  stock: string;
  status: ListingStatusValue;
  featured: boolean;
  description: string;
  highlights: string;
  features: string;
  mileage: string;
  fuel: string;
  transmission: string;
  engine: string;
  power: string;
  torque: string;
  zeroToSixty: string;
  topSpeed: string;
  color: string;
  colorHex: string;
  images: string[];
  spinFrames: string[];
  hotspots: { x: string; y: string; label: string; detail: string }[];
}

const CATEGORY_SUGGESTIONS = [
  "Grand Tourer",
  "Electric SUV",
  "Track Roadster",
  "Cafe Racer",
  "Electric Sport",
  "Exhaust",
  "Rider Gear",
  "Suspension",
];

const STATUSES: ListingStatusValue[] = ["DRAFT", "PUBLISHED", "RESERVED", "SOLD"];

const TYPE_OPTIONS: { value: ListingTypeValue; label: string }[] = [
  { value: "CAR", label: "Car" },
  { value: "BIKE", label: "Motorcycle" },
  { value: "PART", label: "Part / gear" },
];

function toFormState(listing?: ListingDTO | null): FormState {
  return {
    title: listing?.title ?? "",
    slug: listing?.slug ?? "",
    type: listing?.type ?? "CAR",
    category: listing?.category ?? "",
    tagline: listing?.tagline ?? "",
    brand: listing?.brand ?? "Aurelia",
    model: listing?.model ?? "",
    year: listing?.year != null ? String(listing.year) : "",
    condition: listing?.condition ?? "New",
    price: listing?.price != null ? String(listing.price) : "",
    compareAtPrice: listing?.compareAtPrice != null ? String(listing.compareAtPrice) : "",
    stock: listing ? String(listing.stock) : "1",
    status: listing?.status ?? "DRAFT",
    featured: listing?.featured ?? false,
    description: listing?.description ?? "",
    highlights: (listing?.highlights ?? []).join("\n"),
    features: (listing?.features ?? []).join("\n"),
    mileage: listing?.mileage != null ? String(listing.mileage) : "",
    fuel: listing?.fuel ?? "",
    transmission: listing?.transmission ?? "",
    engine: listing?.engine ?? "",
    power: listing?.power ?? "",
    torque: listing?.torque ?? "",
    zeroToSixty: listing?.zeroToSixty ?? "",
    topSpeed: listing?.topSpeed ?? "",
    color: listing?.color ?? "",
    colorHex: listing?.colorHex ?? "",
    images: listing?.images ?? [],
    spinFrames: listing?.spinFrames ?? [],
    hotspots: (listing?.hotspots ?? []).map((h) => ({
      x: String(h.x),
      y: String(h.y),
      label: h.label,
      detail: h.detail,
    })),
  };
}

const toLines = (value: string) =>
  value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

const toNumberOrNull = (value: string) => {
  if (value.trim() === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-4xl border border-line bg-panel/70 p-6 md:p-8">
      <div className="mb-6">
        <h2 className="text-xl font-semibold tracking-[-0.02em]">{title}</h2>
        {description ? <p className="mt-1 text-xs text-fog">{description}</p> : null}
      </div>
      {children}
    </section>
  );
}

function MediaField({
  label,
  hint,
  value,
  onChange,
  onError,
}: {
  label: string;
  hint: string;
  value: string[];
  onChange: (next: string[]) => void;
  onError: (message: string | null) => void;
}) {
  const [url, setUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function addUrl() {
    const clean = url.trim();
    if (!clean) return;
    onChange([...value, clean]);
    setUrl("");
  }

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    onError(null);
    try {
      const next = [...value];
      for (const file of Array.from(files)) {
        const body = new FormData();
        body.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body });
        const json = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
        if (!res.ok || !json.url) {
          onError(json.error ?? "Upload failed. Paste an image URL instead.");
          continue;
        }
        next.push(json.url);
      }
      onChange(next);
    } catch {
      onError("Upload failed. Paste an image URL instead.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <div>
      <div className="mb-2 text-[11px] font-semibold tracking-[0.16em] text-fog uppercase">{label}</div>
      <p className="mb-3 text-xs text-fog/80">{hint}</p>

      {value.length > 0 ? (
        <div className="mb-4 flex flex-wrap gap-3">
          {value.map((src, index) => (
            <div key={`${src}-${index}`} className="group relative h-24 w-32 overflow-hidden rounded-2xl border border-line-2 bg-panel-2">
              <SmartImage src={src} alt="" sizes="128px" className="object-cover" />
              <button
                type="button"
                onClick={() => onChange(value.filter((_, i) => i !== index))}
                className="absolute top-1.5 right-1.5 flex size-7 cursor-pointer items-center justify-center rounded-full bg-ink/85 text-mist transition hover:bg-red-500 hover:text-white"
                aria-label={`Remove image ${index + 1}`}
              >
                <X className="size-3.5" />
              </button>
              <span className="absolute bottom-1.5 left-2 rounded-md bg-ink/80 px-1.5 py-0.5 text-[10px] font-semibold text-gold tabular-nums">
                {index + 1}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="mb-4 flex items-center gap-3 rounded-2xl border border-dashed border-line-2 p-4 text-xs text-fog">
          <ImagePlus className="size-4 text-accent" /> No images yet. Add a URL or upload a file.
        </div>
      )}

      <div className="flex flex-col gap-2.5 sm:flex-row">
        <Input
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addUrl();
            }
          }}
          placeholder="Paste an image URL, e.g. /products/vanta-gt.png"
          aria-label={`${label} URL`}
        />
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={addUrl}
            className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-2xl border border-line-2 bg-ghost px-4 text-xs font-semibold transition hover:border-gold/50 hover:text-accent"
          >
            <Plus className="size-3.5" /> Add URL
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/svg+xml"
            multiple
            className="hidden"
            onChange={(event) => handleFiles(event.target.files)}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-2xl bg-gold px-4 text-xs font-semibold text-ink transition hover:bg-gold-2 disabled:opacity-60"
          >
            {uploading ? <Loader2 className="size-3.5 animate-spin" /> : <Upload className="size-3.5" />}
            {uploading ? "Uploading…" : "Upload"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function ListingForm({ initial }: { initial?: ListingDTO | null }) {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(() => toFormState(initial));
  const [slugTouched, setSlugTouched] = useState(Boolean(initial));
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function handleTitle(value: string) {
    setForm((current) => ({
      ...current,
      title: value,
      slug: slugTouched ? current.slug : slugify(value),
    }));
  }

  function updateHotspot(index: number, key: "x" | "y" | "label" | "detail", value: string) {
    setForm((current) => ({
      ...current,
      hotspots: current.hotspots.map((hotspot, i) => (i === index ? { ...hotspot, [key]: value } : hotspot)),
    }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (form.images.length === 0) {
      setError("Add at least one image before saving.");
      return;
    }
    if (!form.slug.trim()) {
      setError("Slug is required.");
      return;
    }

    const payload: ListingInput = {
      id: initial?.id,
      title: form.title.trim(),
      slug: form.slug.trim(),
      type: form.type,
      category: form.category.trim(),
      tagline: form.tagline.trim(),
      brand: form.brand.trim(),
      model: form.model.trim(),
      year: toNumberOrNull(form.year),
      price: toNumberOrNull(form.price) ?? 0,
      compareAtPrice: toNumberOrNull(form.compareAtPrice),
      mileage: toNumberOrNull(form.mileage),
      condition: form.condition.trim() || "New",
      fuel: form.fuel,
      transmission: form.transmission,
      engine: form.engine,
      power: form.power,
      torque: form.torque,
      zeroToSixty: form.zeroToSixty,
      topSpeed: form.topSpeed,
      color: form.color,
      colorHex: form.colorHex,
      stock: toNumberOrNull(form.stock) ?? 0,
      status: form.status,
      featured: form.featured,
      description: form.description.trim(),
      highlights: toLines(form.highlights),
      features: toLines(form.features),
      images: form.images,
      spinFrames: form.spinFrames,
      hotspots: form.hotspots
        .filter((hotspot) => hotspot.label.trim().length > 0)
        .map((hotspot) => ({
          x: Math.min(100, Math.max(0, toNumberOrNull(hotspot.x) ?? 50)),
          y: Math.min(100, Math.max(0, toNumberOrNull(hotspot.y) ?? 50)),
          label: hotspot.label.trim(),
          detail: hotspot.detail.trim(),
        })),
    };

    startTransition(async () => {
      const res = await saveListing(payload);
      if (!res.ok) {
        setError(res.error);
        return;
      }
      router.push("/admin/inventory");
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <Section title="Basics" description="What is it, and what should customers see first?">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Title" className="sm:col-span-2">
            <Input
              value={form.title}
              onChange={(event) => handleTitle(event.target.value)}
              placeholder="Vanta GT"
              required
            />
          </Field>
          <Field label="URL slug" hint={`/inventory/${form.slug || "your-slug"}`}>
            <Input
              value={form.slug}
              onChange={(event) => {
                setSlugTouched(true);
                set("slug", slugify(event.target.value));
              }}
              placeholder="vanta-gt"
              required
            />
          </Field>
          <Field label="Type">
            <Select value={form.type} onValueChange={(value) => set("type", value as ListingTypeValue)}>
              <SelectTrigger aria-label="Type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TYPE_OPTIONS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Category">
            <Input
              value={form.category}
              onChange={(event) => set("category", event.target.value)}
              placeholder="Grand Tourer"
              list="category-suggestions"
              required
            />
            <datalist id="category-suggestions">
              {CATEGORY_SUGGESTIONS.map((category) => (
                <option key={category} value={category} />
              ))}
            </datalist>
          </Field>
          <Field label="Condition">
            <Input
              value={form.condition}
              onChange={(event) => set("condition", event.target.value)}
              placeholder="New / Certified / Used"
            />
          </Field>
          <Field label="Tagline" className="sm:col-span-2">
            <Input
              value={form.tagline}
              onChange={(event) => set("tagline", event.target.value)}
              placeholder="A grand tourer built for the quiet hours."
              maxLength={160}
            />
          </Field>
          <Field label="Brand">
            <Input value={form.brand} onChange={(event) => set("brand", event.target.value)} placeholder="Aurelia" />
          </Field>
          <Field label="Model">
            <Input value={form.model} onChange={(event) => set("model", event.target.value)} placeholder="Vanta GT" />
          </Field>
          <Field label="Year">
            <Input
              type="number"
              value={form.year}
              onChange={(event) => set("year", event.target.value)}
              placeholder="2024"
              min={1900}
              max={2100}
            />
          </Field>
        </div>
      </Section>

      <Section title="Price & availability" description="Prices are in US dollars. Stock controls how many can be reserved.">
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Price (USD)">
            <Input
              type="number"
              value={form.price}
              onChange={(event) => set("price", event.target.value)}
              placeholder="128500"
              min={0}
              step={1}
              required
            />
          </Field>
          <Field label="Compare-at price (optional)" hint="Shown crossed out next to the price.">
            <Input
              type="number"
              value={form.compareAtPrice}
              onChange={(event) => set("compareAtPrice", event.target.value)}
              placeholder="139000"
              min={0}
              step={1}
            />
          </Field>
          <Field label="Stock">
            <Input
              type="number"
              value={form.stock}
              onChange={(event) => set("stock", event.target.value)}
              min={0}
              max={999}
            />
          </Field>
          <Field label="Status">
            <Select value={form.status} onValueChange={(value) => set("status", value as ListingStatusValue)}>
              <SelectTrigger aria-label="Status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status === "PUBLISHED" ? "Published (live)" : status.charAt(0) + status.slice(1).toLowerCase()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <div className="flex items-end sm:col-span-2">
            <button
              type="button"
              onClick={() => set("featured", !form.featured)}
              aria-pressed={form.featured}
              className={cn(
                "flex h-12 w-full cursor-pointer items-center justify-between rounded-2xl border px-4 text-sm font-medium transition sm:w-auto sm:min-w-72",
                form.featured
                  ? "border-gold/50 bg-gold/10 text-accent"
                  : "border-line-2 bg-ghost text-fg/80 hover:border-gold/40",
              )}
            >
              Feature on the homepage
              <span
                className={cn(
                  "relative ml-6 h-6 w-11 rounded-full transition",
                  form.featured ? "bg-gold" : "bg-ghost-2",
                )}
              >
                <span
                  className={cn(
                    "absolute top-0.5 size-5 rounded-full bg-ink transition-all",
                    form.featured ? "left-[calc(100%-1.375rem)]" : "left-0.5",
                  )}
                />
              </span>
            </button>
          </div>
        </div>
      </Section>

      <Section title="Story" description="One line per highlight and per included feature.">
        <div className="grid gap-5">
          <Field label="Description">
            <Textarea
              value={form.description}
              onChange={(event) => set("description", event.target.value)}
              placeholder="Tell the story of this machine in two or three short paragraphs."
              className="min-h-36"
              required
            />
          </Field>
          <div className="grid gap-5 md:grid-cols-2">
            <Field label="Highlights" hint="Shown beside the viewer. Max 12 lines.">
              <Textarea
                value={form.highlights}
                onChange={(event) => set("highlights", event.target.value)}
                placeholder={"Hand-finished paint\nCarbon-ceramic brakes"}
              />
            </Field>
            <Field label="Included features" hint="Shown in the 'What comes with it' grid.">
              <Textarea
                value={form.features}
                onChange={(event) => set("features", event.target.value)}
                placeholder={"12-month warranty\nFirst service included"}
              />
            </Field>
          </div>
        </div>
      </Section>

      <Section title="Specifications" description="Leave anything blank if it does not apply. Empty fields are hidden on the product page.">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Field label="Mileage (mi)">
            <Input type="number" value={form.mileage} onChange={(event) => set("mileage", event.target.value)} placeholder="1240" min={0} />
          </Field>
          <Field label="Fuel">
            <Input value={form.fuel} onChange={(event) => set("fuel", event.target.value)} placeholder="Petrol / Electric" />
          </Field>
          <Field label="Transmission">
            <Input value={form.transmission} onChange={(event) => set("transmission", event.target.value)} placeholder="8-speed dual-clutch" />
          </Field>
          <Field label="Engine / motor">
            <Input value={form.engine} onChange={(event) => set("engine", event.target.value)} placeholder="4.0L twin-turbo V8" />
          </Field>
          <Field label="Power">
            <Input value={form.power} onChange={(event) => set("power", event.target.value)} placeholder="612 hp" />
          </Field>
          <Field label="Torque">
            <Input value={form.torque} onChange={(event) => set("torque", event.target.value)} placeholder="590 lb-ft" />
          </Field>
          <Field label="0–60 mph">
            <Input value={form.zeroToSixty} onChange={(event) => set("zeroToSixty", event.target.value)} placeholder="3.1 s" />
          </Field>
          <Field label="Top speed">
            <Input value={form.topSpeed} onChange={(event) => set("topSpeed", event.target.value)} placeholder="198 mph" />
          </Field>
          <Field label="Colour name">
            <Input value={form.color} onChange={(event) => set("color", event.target.value)} placeholder="Aubergine Noir" />
          </Field>
          <Field label="Colour swatch (hex)">
            <div className="flex gap-2.5">
              <input
                type="color"
                value={/^#[0-9a-fA-F]{6}$/.test(form.colorHex) ? form.colorHex : "#3b1e4e"}
                onChange={(event) => set("colorHex", event.target.value)}
                className="h-12 w-14 cursor-pointer rounded-2xl border border-line-2 bg-ghost p-1.5"
                aria-label="Colour swatch picker"
              />
              <Input value={form.colorHex} onChange={(event) => set("colorHex", event.target.value)} placeholder="#3b1e4e" />
            </div>
          </Field>
        </div>
      </Section>

      <Section title="Media" description="The first image is the cover. Use 4:3 or 3:2 photos with the machine centred.">
        <div className="flex flex-col gap-8">
          <MediaField
            label="Product images"
            hint="JPG, PNG, WebP, AVIF or SVG up to 8 MB. Pasted https URLs work with any host."
            value={form.images}
            onChange={(next) => set("images", next)}
            onError={setError}
          />
          <MediaField
            label="360° turntable frames (optional)"
            hint="Add 8 to 36 frames in rotation order for drag-to-spin. With two or more frames the viewer switches to 360° mode automatically."
            value={form.spinFrames}
            onChange={(next) => set("spinFrames", next)}
            onError={setError}
          />
        </div>
      </Section>

      <Section
        title="Interactive hotspots"
        description="Gold points on the photo. X and Y are percentages from the top-left of the image (0–100). Shown when there are no 360° frames."
      >
        {form.hotspots.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line-2 p-4 text-xs text-fog">
            No hotspots yet. Add one to point out a feature on the photo.
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {form.hotspots.map((hotspot, index) => (
              <div key={index} className="grid gap-3 rounded-3xl border border-line bg-canvas/40 p-4 sm:grid-cols-[78px_78px_1fr] lg:grid-cols-[78px_78px_0.9fr_1.3fr_auto]">
                <Field label="X %" className="mb-0">
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={hotspot.x}
                    onChange={(event) => updateHotspot(index, "x", event.target.value)}
                    placeholder="45"
                    aria-label={`Hotspot ${index + 1} X position`}
                  />
                </Field>
                <Field label="Y %" className="mb-0">
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={hotspot.y}
                    onChange={(event) => updateHotspot(index, "y", event.target.value)}
                    placeholder="55"
                    aria-label={`Hotspot ${index + 1} Y position`}
                  />
                </Field>
                <Field label="Label" className="mb-0">
                  <Input
                    value={hotspot.label}
                    onChange={(event) => updateHotspot(index, "label", event.target.value)}
                    placeholder="Twin-turbo V8"
                    aria-label={`Hotspot ${index + 1} label`}
                  />
                </Field>
                <Field label="Detail" className="mb-0">
                  <Input
                    value={hotspot.detail}
                    onChange={(event) => updateHotspot(index, "detail", event.target.value)}
                    placeholder="4.0 litres, 612 hp, 590 lb-ft of torque."
                    aria-label={`Hotspot ${index + 1} detail`}
                  />
                </Field>
                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={() => set("hotspots", form.hotspots.filter((_, i) => i !== index))}
                    className="flex size-12 cursor-pointer items-center justify-center rounded-2xl border border-line-2 text-fg/70 transition hover:border-red-400/60 hover:text-red-300 light:hover:text-red-700"
                    aria-label={`Remove hotspot ${index + 1}`}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        <button
          type="button"
          onClick={() =>
            set("hotspots", [...form.hotspots, { x: "50", y: "50", label: "", detail: "" }])
          }
          className="mt-4 inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-line-2 bg-ghost px-5 text-xs font-semibold transition hover:border-gold/50 hover:text-accent"
        >
          <Plus className="size-3.5" /> Add hotspot
        </button>
      </Section>

      {error ? (
        <div className="rounded-2xl border border-red-400/25 bg-red-400/10 px-4 py-3 text-sm text-red-200 light:border-red-700/30 light:bg-red-500/10 light:text-red-700" role="alert">
          {error}
        </div>
      ) : null}

      <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-4xl border border-line-2 bg-panel/90 p-4 backdrop-blur-xl">
        <span className="px-2 text-xs text-fog">
          {initial ? "Changes go live as soon as you save." : "New listings start as drafts unless you choose Published."}
        </span>
        <div className="flex items-center gap-3">
          <Link href="/admin/inventory" className={cn(buttonVariants({ variant: "ghost" }), "h-11")}>
            Cancel
          </Link>
          <Button type="submit" disabled={pending} className="h-11 min-w-36">
            {pending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            {pending ? "Saving…" : initial ? "Save changes" : "Create listing"}
          </Button>
        </div>
      </div>
    </form>
  );
}
