import React from "react";
import { CalendarClock, MapPin, PackageSearch, Truck } from "lucide-react";
import PolicyPage from "@/components/PolicyPage";
import { formatPrice } from "@/lib/currency";
import { getSettings } from "@/lib/settings";

const shippingRows = [
  {
    method: "Standard shipping",
    delivery: "3–5 business days after dispatch",
    freeOver: 50,
    fee: 4.99,
  },
];

const highlights = [
  {
    icon: CalendarClock,
    title: "Quick dispatch",
    description:
      "Most orders are packed and handed to the courier within 1–2 business days, excluding Sundays and public holidays.",
  },
  {
    icon: MapPin,
    title: "Nationwide delivery",
    description:
      "We deliver to residential and business addresses across the country through trusted courier partners.",
  },
  {
    icon: PackageSearch,
    title: "Track every step",
    description:
      "Your order page updates as the parcel moves, and tracking details are added once it leaves our warehouse.",
  },
];

export default async function ShippingPage() {
  const settings = await getSettings();
  const currency = settings.currencyCode || "USD";

  const rows = shippingRows.map((row) => ({
    ...row,
    cost: `Free over ${formatPrice(row.freeOver, currency)} · otherwise ${formatPrice(row.fee, currency)}`,
  }));

  return (
    <PolicyPage
      eyebrow="Help & policies"
      title="Shipping policy"
      description="Everything you need to know about processing times, delivery windows, and shipping costs."
    >
      <div className="grid gap-4 sm:grid-cols-3">
        {highlights.map((item) => {
          const Icon = item.icon;
          return (
            <section key={item.title} className="rounded-xl border border-foreground bg-card p-5">
              <span className="flex size-10 items-center justify-center rounded-md border border-foreground bg-primary text-primary-foreground">
                <Icon className="size-4.5" />
              </span>
              <h2 className="mt-4 text-sm font-extrabold">{item.title}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {item.description}
              </p>
            </section>
          );
        })}
      </div>

      <section className="rounded-xl border border-foreground bg-card p-6">
        <div className="flex items-center gap-2">
          <Truck className="size-4 text-muted-foreground" />
          <h2 className="text-base font-extrabold">Rates and delivery times</h2>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr className="border-b border-foreground/20 text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
                <th className="py-3 font-bold">Method</th>
                <th className="py-3 font-bold">Estimated delivery</th>
                <th className="py-3 font-bold">Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-foreground/10">
              {rows.map((row) => (
                <tr key={row.method}>
                  <td className="py-4 font-bold">{row.method}</td>
                  <td className="py-4 text-muted-foreground">{row.delivery}</td>
                  <td className="py-4 text-muted-foreground">{row.cost}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
          Delivery estimates start after dispatch, not after the order is placed. Remote areas may
          take one to two extra days.
        </p>
      </section>

      <section className="rounded-xl border border-foreground bg-card p-6">
        <h2 className="text-base font-extrabold">Good to know</h2>
        <ul className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
          <li className="flex gap-3">
            <span className="mt-2 size-1.5 shrink-0 rounded-full bg-foreground" />
            Shipping is calculated on the item subtotal before tax. Adding one more item can unlock
            free shipping.
          </li>
          <li className="flex gap-3">
            <span className="mt-2 size-1.5 shrink-0 rounded-full bg-foreground" />
            If nobody is available at the delivery address, the courier will leave instructions for
            a reattempt or pickup.
          </li>
          <li className="flex gap-3">
            <span className="mt-2 size-1.5 shrink-0 rounded-full bg-foreground" />
            Orders that are cancelled before dispatch are refunded in full, including any shipping
            fee.
          </li>
        </ul>
      </section>
    </PolicyPage>
  );
}
