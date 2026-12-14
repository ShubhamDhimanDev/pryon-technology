import Image from "next/image";
import { Check, CreditCard, Landmark, Search, ShoppingBag, Smartphone, Sparkles } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";

/*
 * Illustrative screens for the Journey section: one made-up store, one order (#1042)
 * followed from search to dashboard. No real customers, numbers or third-party UI.
 *
 * `j-in` elements animate in when their step is on screen; `at()` sets the delay.
 */

const at = (seconds: number) => ({ "--d": `${seconds}s` }) as CSSProperties;

const MUG = "/images/flow-product-1.jpg";
const TOTE = "/images/flow-product-2.jpg";
const PLANTER = "/images/flow-product-3.jpg";

function Product({ src, className = "" }: { src: string; className?: string }) {
  return (
    <Image src={src} alt="" width={1200} height={1200} sizes="240px" className={"aspect-square w-full object-cover " + className} />
  );
}

function Window({ address, children }: { address: string; children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-white text-left text-navy shadow-[0_28px_56px_-36px_rgba(11,31,58,0.45)]">
      <div className="flex items-center gap-1.5 border-b border-line px-3 py-2">
        <span className="h-2 w-2 rounded-full bg-line" />
        <span className="h-2 w-2 rounded-full bg-line" />
        <span className="h-2 w-2 rounded-full bg-line" />
        <span className="ml-2 flex-1 truncate rounded-full bg-mist px-3 py-0.5 text-[11px] text-slate">{address}</span>
      </div>
      {children}
    </div>
  );
}

/* 1 — Get found */
function SearchScreen() {
  return (
    <Window address="Search">
      <div className="space-y-3 p-4 sm:p-5">
        <div className="flex items-center gap-2.5 rounded-full border border-line px-4 py-2.5 text-[13px]">
          <Search size={15} className="shrink-0 text-slate" />
          handmade ceramic mugs online
        </div>
        <div className="j-in rounded-xl bg-mist p-4" style={at(0.25)}>
          <p className="flex items-center gap-1.5 text-[11px] font-semibold text-teal">
            <Sparkles size={13} /> AI answer
          </p>
          <p className="mt-1.5 text-[13px] leading-relaxed">
            For handmade mugs, <strong>Your Store</strong> sells matte ceramic mugs made in small batches.
          </p>
          <span className="mt-2 inline-block rounded-full border border-line bg-white px-2.5 py-0.5 text-[11px] text-slate">
            your-store.example
          </span>
        </div>
        <div className="j-in rounded-xl border-2 border-mint p-3.5" style={at(0.5)}>
          <p className="text-[11px] text-slate">your-store.example › mugs</p>
          <p className="mt-0.5 text-[15px] font-semibold text-blue">Handmade ceramic mugs | Your Store</p>
          <p className="mt-1 text-[12px] text-slate">Matte, everyday mugs. Order online and pay by UPI or card.</p>
        </div>
        <div className="j-in px-3.5 pt-1" style={at(0.65)}>
          <p className="text-[11px] text-slate/70">another-site.example</p>
          <p className="mt-0.5 text-[13px] text-slate">Mugs and drinkware</p>
        </div>
      </div>
    </Window>
  );
}

/* 2 — Website */
function SiteScreen() {
  return (
    <div className="relative pb-6 pr-4 sm:pr-8">
      <Window address="your-store.example">
        <div className="p-4 sm:p-5">
          <div className="flex items-center justify-between text-[11px] text-slate">
            <span className="text-[13px] font-bold text-navy">Your Store</span>
            <span className="flex gap-3">
              <span>Shop</span>
              <span>About</span>
              <span>Contact</span>
            </span>
          </div>
          <div className="mt-4 grid grid-cols-[1.1fr_1fr] items-center gap-4">
            <div className="j-in" style={at(0.2)}>
              <p className="text-xl font-bold leading-tight tracking-tight sm:text-2xl">Made by hand, for every day.</p>
              <p className="mt-2 text-[12px] text-slate">Small-batch homeware.</p>
              <span className="mt-3 inline-block rounded-full bg-navy px-4 py-1.5 text-[12px] font-semibold text-white">
                Shop mugs
              </span>
            </div>
            <div className="j-in overflow-hidden rounded-xl" style={at(0.35)}>
              <Product src={MUG} />
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2.5">
            {[
              { name: "Mugs", src: MUG },
              { name: "Totes", src: TOTE },
              { name: "Planters", src: PLANTER },
            ].map((c, i) => (
              <div key={c.name} className="j-in overflow-hidden rounded-lg border border-line" style={at(0.45 + i * 0.08)}>
                <Product src={c.src} className="!aspect-[3/2]" />
                <p className="px-2 py-1.5 text-[11px] font-semibold">{c.name}</p>
              </div>
            ))}
          </div>
        </div>
      </Window>
      {/* the same page on a phone */}
      <div
        className="j-in absolute bottom-0 right-0 w-[26%] max-w-32 rounded-[1.25rem] border-4 border-navy bg-white p-2 text-left shadow-xl"
        style={at(0.7)}
      >
        <p className="text-[9px] font-bold text-navy">Your Store</p>
        <div className="mt-1.5 overflow-hidden rounded-md">
          <Product src={MUG} />
        </div>
        <p className="mt-1.5 text-[10px] font-bold leading-tight text-navy">Made by hand, for every day.</p>
        <span className="mt-1.5 block rounded-full bg-navy py-1 text-center text-[9px] font-semibold text-white">Shop mugs</span>
      </div>
    </div>
  );
}

/* 3 — Store */
function ProductScreen() {
  return (
    <Window address="your-store.example/mugs/matte">
      <div className="p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-bold">Your Store</span>
          <span className="relative">
            <ShoppingBag size={19} />
            <span
              className="j-in absolute -right-1.5 -top-1.5 grid h-4 w-4 place-items-center rounded-full bg-mint text-[9px] font-bold"
              style={at(0.9)}
            >
              1
            </span>
          </span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4">
          <div className="self-start overflow-hidden rounded-xl">
            <Product src={MUG} />
          </div>
          <div className="flex min-w-0 flex-col">
            <p className="text-[15px] font-bold leading-snug sm:text-lg">Matte ceramic mug</p>
            <p className="mt-1 text-lg font-bold">₹649</p>
            <p className="mt-1 text-[12px] leading-relaxed text-slate">350 ml. Glazed inside, matte outside.</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {["Navy", "Sand", "Teal"].map((colour, i) => (
                <span
                  key={colour}
                  className={"rounded-full border px-2.5 py-1 text-[11px] " + (i === 0 ? "border-navy font-semibold" : "border-line text-slate")}
                >
                  {colour}
                </span>
              ))}
            </div>
            <span className="mt-auto block rounded-full bg-navy px-2 py-2 text-center text-[12px] font-semibold text-white">
              Add to cart
            </span>
          </div>
        </div>
        <p className="j-in mt-3 flex items-center gap-2 rounded-xl bg-mist px-3 py-2.5 text-[12px] font-semibold" style={at(0.9)}>
          <span className="grid h-5 w-5 place-items-center rounded-full bg-mint">
            <Check size={12} strokeWidth={3} />
          </span>
          Added to cart
        </p>
      </div>
    </Window>
  );
}

/* 4 — Payment */
function CheckoutScreen() {
  const methods = [
    { name: "UPI", icon: Smartphone },
    { name: "Card", icon: CreditCard },
    { name: "Net banking", icon: Landmark },
  ];
  return (
    <Window address="your-store.example/checkout">
      <div className="p-4 sm:p-5">
        <p className="text-[13px] font-bold">Checkout</p>
        <dl className="mt-3 space-y-1.5 text-[13px]">
          <div className="flex justify-between">
            <dt className="text-slate">Matte ceramic mug</dt>
            <dd>₹649</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate">Delivery</dt>
            <dd>₹60</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-2 font-bold">
            <dt>Total</dt>
            <dd>₹709</dd>
          </div>
        </dl>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {methods.map((m, i) => (
            <span
              key={m.name}
              className={
                "flex flex-col items-center gap-1 rounded-xl border py-2.5 text-[11px] font-semibold " +
                (i === 0 ? "border-blue bg-blue/5 text-blue" : "border-line text-slate")
              }
            >
              <m.icon size={17} />
              {m.name}
            </span>
          ))}
        </div>
        <span className="mt-3 block rounded-full bg-blue py-2.5 text-center text-[13px] font-semibold text-white">Pay ₹709</span>
        <div className="j-in mt-3 flex items-center gap-3 rounded-xl bg-navy p-3 text-white" style={at(0.8)}>
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-mint text-navy">
            <Check size={15} strokeWidth={3} />
          </span>
          <p className="text-[12px] leading-snug">
            <strong className="block text-[13px]">Payment received</strong>
            Order #1042
          </p>
        </div>
      </div>
    </Window>
  );
}

/* 5 — Follow up */
function MessageScreen() {
  const bubble = "j-in w-fit max-w-[85%] rounded-2xl px-3.5 py-2 text-[12.5px] leading-snug";
  return (
    <div className="mx-auto max-w-[23rem]">
      <div className="overflow-hidden rounded-[1.75rem] border border-line bg-white text-left text-navy shadow-[0_28px_56px_-36px_rgba(11,31,58,0.45)]">
        <div className="flex items-center gap-2.5 border-b border-line px-4 py-3">
          <span className="grid h-8 w-8 place-items-center rounded-full bg-navy text-[11px] font-bold text-white">YS</span>
          <p className="text-[13px] font-bold leading-tight">
            Your Store
            <span className="block text-[11px] font-normal text-slate">Sent automatically</span>
          </p>
        </div>
        <div className="space-y-2 bg-mist p-3.5">
          <p className={bubble + " bg-white"} style={at(0.25)}>
            Order #1042 is confirmed. ₹709 received.
          </p>
          <p className={bubble + " bg-white"} style={at(0.55)}>
            Your mug is packed and on its way.
          </p>
          <p className={bubble + " bg-white"} style={at(0.85)}>
            Delivered. Want another one in Sand?
          </p>
          <p className={bubble + " ml-auto bg-navy text-white"} style={at(1.25)}>
            Yes please
          </p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap justify-center gap-2">
        {["CRM updated", "Invoice sent", "Report ready"].map((t, i) => (
          <span
            key={t}
            className="j-in flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-[11px] font-semibold text-navy"
            style={at(1.4 + i * 0.12)}
          >
            <Check size={12} strokeWidth={3} className="text-teal" />
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

/* 6 — Run it all */
function DashboardScreen() {
  const orders = [
    { id: "#1042", item: "Matte mug", status: "New", tone: "bg-blue/10 text-blue" },
    { id: "#1041", item: "Canvas tote", status: "Packing", tone: "bg-mist text-slate" },
    { id: "#1040", item: "Planter", status: "Shipped", tone: "bg-mint/20 text-[#0a7a5a]" },
    { id: "#1039", item: "Matte mug", status: "Shipped", tone: "bg-mint/20 text-[#0a7a5a]" },
  ];
  return (
    <Window address="your-store.example/admin">
      <div className="grid grid-cols-[6rem_1fr] max-[359px]:grid-cols-1 sm:grid-cols-[7rem_1fr]">
        <ul className="space-y-1 bg-navy p-2.5 text-[11px] text-white/70 max-[359px]:hidden">
          {["Orders", "Products", "Customers", "Reports"].map((item, i) => (
            <li key={item} className={"rounded-lg px-2 py-1.5 " + (i === 0 ? "bg-white/15 font-semibold text-white" : "")}>
              {item}
            </li>
          ))}
        </ul>
        <div className="min-w-0 p-3.5">
          <p className="text-[13px] font-bold">Orders today</p>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            {[
              ["New", "3"],
              ["Packing", "2"],
              ["Shipped", "8"],
            ].map(([name, count], i) => (
              <div key={name} className="j-in rounded-xl bg-mist p-2.5" style={at(0.2 + i * 0.1)}>
                <p className="text-[10px] text-slate">{name}</p>
                <p className="text-lg font-bold">{count}</p>
              </div>
            ))}
          </div>
          <ul className="mt-3 divide-y divide-line text-[12px]">
            {orders.map((o, i) => (
              <li key={o.id} className="j-in flex items-center gap-2 py-2" style={at(0.5 + i * 0.1)}>
                <span className="font-semibold">{o.id}</span>
                <span className="min-w-0 flex-1 truncate text-slate">{o.item}</span>
                <span className={"shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold " + o.tone}>{o.status}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Window>
  );
}

/** Same order as JOURNEY in lib/site.ts. */
export const SCREENS = [SearchScreen, SiteScreen, ProductScreen, CheckoutScreen, MessageScreen, DashboardScreen];
