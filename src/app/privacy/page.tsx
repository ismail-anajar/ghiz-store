import React from "react";
import { Cookie, Database, Eye, Lock, Mail, ShieldCheck, type LucideIcon } from "lucide-react";
import PolicyPage from "@/components/PolicyPage";
import { getSettings } from "@/lib/settings";

interface Section {
  icon: LucideIcon;
  title: string;
  body: React.ReactNode;
}

const sections: Section[] = [
  {
    icon: Eye,
    title: "1. Information we collect",
    body: (
      <>
        When you create an account or place an order we collect the details needed to fulfil it:
        your name, email address, delivery addresses, order contents, and order totals. We also
        receive basic technical data such as your browser type and approximate location when you
        browse the store.
      </>
    ),
  },
  {
    icon: Database,
    title: "2. How we use your information",
    body: (
      <>
        Your data is used to authenticate your account, process and deliver orders, show your order
        history, respond to support requests, and keep the store secure. We do not sell or rent your
        personal information.
      </>
    ),
  },
  {
    icon: Lock,
    title: "3. How we protect it",
    body: (
      <>
        Passwords are stored as salted hashes, sessions use short-lived access tokens, and
        sensitive routes require authentication. Only the information needed for each task is
        exposed to the browser. No payment card data is collected by this demo store.
      </>
    ),
  },
  {
    icon: Cookie,
    title: "4. Cookies and local storage",
    body: (
      <>
        We use a secure refresh cookie to keep you signed in. Your cart is stored in your browser
        so it survives page refreshes. You can clear these at any time through your browser
        settings; doing so will sign you out and empty your cart.
      </>
    ),
  },
  {
    icon: ShieldCheck,
    title: "5. Sharing and service providers",
    body: (
      <>
        We share only what is required with infrastructure and delivery partners that help us run
        the store. We may also disclose information when required by law or to protect the rights
        and safety of customers and the store.
      </>
    ),
  },
  {
    icon: Mail,
    title: "6. Your choices",
    body: (
      <>
        You can update your name, email, password, and addresses from your account page at any time.
        To request deletion of your account data, contact support and we will confirm the next
        steps.
      </>
    ),
  },
];

export const dynamic = "force-dynamic";

export default async function PrivacyPage() {
  const settings = await getSettings();
  const supportEmail = settings.footerMailAddress || "support@ghizlanestore.com";

  return (
    <PolicyPage
      eyebrow="Help & policies"
      title="Privacy policy"
      description="What we collect, why we collect it, and the controls you have over your information."
    >
      <div className="rounded-xl border border-brand/20 bg-brand/5 p-4 text-sm">
        <p className="font-medium">Plain-language summary</p>
        <p className="mt-1 leading-relaxed text-muted-foreground">
          We collect what is needed to run your account and deliver orders. We store passwords
          securely, never collect card details in this demo, and never sell your data.
        </p>
      </div>

      <div className="space-y-4">
        {sections.map((section) => {
          const Icon = section.icon;
          return (
            <section key={section.title} className="rounded-xl border border-foreground bg-card p-6">
              <h2 className="flex items-center gap-2 text-base font-extrabold">
                <Icon className="size-4 text-muted-foreground" />
                {section.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{section.body}</p>
            </section>
          );
        })}
      </div>

      <p className="text-xs text-muted-foreground">
        Questions about this policy? Email{" "}
        <a href={`mailto:${supportEmail}`} className="text-link hover:underline">
          {supportEmail}
        </a>
        .
      </p>
    </PolicyPage>
  );
}
