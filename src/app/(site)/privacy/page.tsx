import type { Metadata } from 'next';
import Link from 'next/link';
import {
  HiOutlineShieldCheck,
  HiOutlineLockClosed,
  HiOutlineUserCircle,
  HiOutlineReceiptRefund,
  HiOutlineXCircle,
  HiOutlineMail,
  HiOutlinePhone,
  HiOutlineLocationMarker,
  HiOutlineDocumentText,
} from 'react-icons/hi';

export const metadata: Metadata = {
  title: 'Privacy Policy',
};

const sections = [
  { id: 'data-security', label: 'Data & Donations', icon: HiOutlineLockClosed },
  { id: 'your-rights', label: 'Your Rights', icon: HiOutlineUserCircle },
  { id: 'refund-yes', label: 'Refund Eligibility', icon: HiOutlineReceiptRefund },
  { id: 'refund-no', label: 'Non-Refundable Cases', icon: HiOutlineXCircle },
  { id: 'membership', label: 'Membership', icon: HiOutlineDocumentText },
  { id: 'contact', label: 'Contact Us', icon: HiOutlineMail },
];

export default function PrivacyPage() {
  return (
    <section className="py-14 sm:py-20 lg:py-24 relative overflow-hidden">
      {/* Decorative background glow */}
      <span className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 z-0 w-[480px] sm:w-[640px] lg:w-[820px] opacity-60 dark:opacity-30">
        <svg viewBox="0 0 820 420" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
          <g filter="url(#blur1)">
            <ellipse cx="260" cy="120" rx="180" ry="120" fill="#4E6EFF" />
          </g>
          <g filter="url(#blur2)">
            <ellipse cx="560" cy="160" rx="180" ry="120" fill="#FF58D5" />
          </g>
          <defs>
            <filter id="blur1" x="-200" y="-200" width="1200" height="800" filterUnits="userSpaceOnUse">
              <feGaussianBlur stdDeviation="90" />
            </filter>
            <filter id="blur2" x="-200" y="-200" width="1200" height="800" filterUnits="userSpaceOnUse">
              <feGaussianBlur stdDeviation="90" />
            </filter>
          </defs>
        </svg>
      </span>

      <div className="wrapper relative z-10">
        {/* Header */}
        <div className="max-w-[800px] mx-auto text-center mb-10 sm:mb-14">
          <span className="inline-flex select-none items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary-500/10 text-primary-500 text-xs sm:text-sm font-medium mb-5">
            <HiOutlineShieldCheck className="text-base select-none" />
            Updated 15 Jan, 2028
          </span>
          <h1 className="text-3xl select-none sm:text-4xl lg:text-[44px] font-bold text-gray-900 dark:text-white mb-4 leading-tight">
            Privacy Policy
          </h1>
          <p className="text-gray-500 select-none dark:text-gray-400 text-sm sm:text-base max-w-[560px] mx-auto leading-relaxed">
            At Arbaz NGO, the trust of our donors, volunteers, and the
            communities we serve means everything to us. Here&apos;s exactly
            how we protect your information and handle donations.
          </p>
        </div>

        <div className="max-w-[1100px] mx-auto grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-8 lg:gap-12">
          {/* Sticky table of contents — desktop only */}
          <aside className="hidden lg:block">
            <div className="sticky top-28 rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-dark-primary p-5">
              <p className="text-xs select-none font-semibold uppercase tracking-wide text-gray-400 mb-4">
                On this page
              </p>
              <nav className="space-y-1">
                {sections.map(({ id, label, icon: Icon }) => (
                  <a
                    key={id}
                    href={`#${id}`}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-gray-500 dark:text-gray-400 hover:text-primary-500 hover:bg-primary-500/5 transition-colors"
                  >
                    <Icon className="text-base shrink-0" />
                    {label}
                  </a>
                ))}
              </nav>
            </div>
          </aside>

          {/* Mobile quick-nav chips */}
          <nav className="lg:hidden -mx-1 mb-2 flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {sections.map(({ id, label, icon: Icon }) => (
              <a
                key={id}
                href={`#${id}`}
                className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-gray-200 dark:border-gray-800 text-xs font-medium text-gray-600 dark:text-gray-300 whitespace-nowrap"
              >
                <Icon className="text-sm" />
                {label}
              </a>
            ))}
          </nav>

          {/* Content */}
          <div className="min-w-0">
            <article className="rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-dark-primary p-6 sm:p-9 lg:p-11 space-y-10 sm:space-y-12">
              <div id="data-security" className="scroll-mt-28 select-none">
                <SectionHeading icon={HiOutlineLockClosed}>
                  Data & Donation Security
                </SectionHeading>
                <p className="select-none text-gray-500 dark:text-gray-400 font-normal leading-7 mb-4">
                  All personal information shared with us by our registered
                  users — including Name, Email, Phone Number, and Address —
                  is collected solely to deliver our services and keep you
                  updated on our programs. This information is stored
                  securely, and we promise our donors and supporters that we
                  will never sell or share their personal information with
                  third parties without consent.
                </p>
                <p className="select-none text-gray-500 dark:text-gray-400 font-normal leading-7">
                  We do not store any credit card or banking information on
                  our servers. All donations and payments are processed
                  securely through trusted, world-leading payment gateways
                  such as PayPal and Razorpay, and our website is protected
                  with SSL encryption to keep every transaction safe.
                </p>
              </div>

              <Divider />

              <div id="your-rights" className="scroll-mt-28 select-none">
                <SectionHeading icon={HiOutlineUserCircle}>
                  Your Rights Over Your Data
                </SectionHeading>
                <p className="text-gray-500 select-none font-normal dark:text-gray-400 leading-7 mb-4">
                  Arbaz NGO collects limited data about visits to our website
                  to help us understand our supporters better and improve our
                  outreach.
                </p>
                <p className="text-gray-500 select-none font-normal dark:text-gray-400 leading-7">
                  If you have an account on our site, have made a donation, or
                  have left comments, you can request to receive an exported
                  file of the personal data we hold about you, including any
                  information you have provided to us. You can also request
                  that we erase any personal data we hold about you. This does
                  not include any data we are obliged to keep for
                  administrative, legal, tax, or security purposes related to
                  donation records.
                </p>
              </div>

              <Divider />

              <div id="refund-yes" className="scroll-mt-28 select-none">
                <SectionHeading icon={HiOutlineReceiptRefund} tone="positive">
                  We Grant a Refund If
                </SectionHeading>
                <ul className="space-y-3.5 select-none">
                  <PolicyItem tone="positive">
                    A donation or payment was made by mistake, such as a
                    duplicate transaction or an incorrect amount entered
                    during checkout.
                  </PolicyItem>
                  <PolicyItem tone="positive">
                    A technical error on our platform caused the transaction
                    to fail or process incorrectly, and we are unable to
                    resolve it on our end.
                  </PolicyItem>
                  <PolicyItem tone="positive">
                    You reached out to our support team first and reported
                    the issue before raising any dispute with your bank or
                    payment provider.
                  </PolicyItem>
                </ul>
              </div>

              <Divider />

              <div id="refund-no" className="scroll-mt-28 select-none">
                <SectionHeading icon={HiOutlineXCircle} tone="negative">
                  We Don&apos;t Grant a Refund If
                </SectionHeading>
                <ul className="space-y-3.5 select-none">
                  <PolicyItem tone="negative">
                    The donation has already been allocated or disbursed to
                    an ongoing program, project, or beneficiary.
                  </PolicyItem>
                  <PolicyItem tone="negative">
                    A dispute or chargeback was filed with your bank or card
                    provider before contacting our support team about the
                    issue.
                  </PolicyItem>
                  <PolicyItem tone="negative">
                    The donation was made intentionally and voluntarily, with
                    no technical error or unauthorized activity involved.
                  </PolicyItem>
                </ul>
              </div>

              <Divider />

              <div id="membership" className="scroll-mt-28 select-none">
                <SectionHeading icon={HiOutlineDocumentText}>
                  Membership Cancellation
                </SectionHeading>
                <div className="space-y-4">
                  <p className="text-gray-500 font-normal dark:text-gray-400 select-none leading-7">
                    You can cancel your recurring donation or membership with
                    Arbaz NGO at any time by sending us an email or opening a
                    support ticket. Unfortunately, we don&apos;t yet have the
                    option to cancel a membership directly from account
                    settings, but we are actively working on adding this
                    feature soon.
                  </p>
                  <p className="text-gray-500 font-normal dark:text-gray-400 select-none leading-7">
                    Still have any questions? Feel free to open a{' '}
                    <Link
                      href="/contact"
                      className="text-primary-500 font-semibold select-none hover:underline"
                    >
                      Support Ticket
                    </Link>{' '}
                    to communicate directly with our team!
                  </p>
                </div>
              </div>
            </article>

            {/* Contact / data controller card */}
            <div
              id="contact"
              className="scroll-mt-28 mt-8 rounded-2xl border border-primary-500/20 bg-primary-500/5 dark:bg-primary-500/10 p-6 sm:p-9"
            >
              <h3 className="text-lg select-none sm:text-xl font-semibold text-gray-900 dark:text-white mb-1.5">
                Questions about your data?
              </h3>
              <p className="text-gray-500 select-none dark:text-gray-400 text-sm sm:text-base mb-6">
                Reach out to our privacy contact at Arbaz NGO directly:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                <ContactItem icon={HiOutlineUserCircle} label="Contact Person">
                  Arbaz Khan
                </ContactItem>
                <ContactItem icon={HiOutlineMail} label="Email">
                  <a
                    href="mailto:arbazkhan90057@gmail.com"
                    className="hover:text-primary-500 select-none transition-colors break-all"
                  >
                    arbazkhan90057@gmail.com
                  </a>
                </ContactItem>
                <ContactItem icon={HiOutlinePhone} label="Phone">
                  <a href="tel:+919005777137" className="hover:text-primary-500 select-none transition-colors">
                    +91 90057 77137
                  </a>
                </ContactItem>
              </div>
              <div className="flex items-center select-none gap-2.5 mt-6 pt-6 border-t border-primary-500/15 text-sm text-gray-600 dark:text-gray-300">
                <HiOutlineLocationMarker className="text-primary-500 text-lg shrink-0" />
                Lucknow, Uttar Pradesh, India
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function SectionHeading({
  icon: Icon,
  children,
  tone,
}: {
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  tone?: 'positive' | 'negative';
}) {
  const toneClasses =
    tone === 'positive'
      ? 'bg-emerald-500/10 text-emerald-500'
      : tone === 'negative'
      ? 'bg-red-500/10 text-red-500'
      : 'bg-primary-500/10 text-primary-500';

  return (
    <h2 className="flex items-center gap-3 text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-4">
      <span className={`inline-flex items-center justify-center w-9 h-9 rounded-lg shrink-0 ${toneClasses}`}>
        <Icon className="text-lg" />
      </span>
      {children}
    </h2>
  );
}

function PolicyItem({
  children,
  tone,
}: {
  children: React.ReactNode;
  tone: 'positive' | 'negative';
}) {
  return (
    <li className="flex gap-3 text-gray-500 dark:text-gray-400 leading-7">
      <span
        className={`mt-2.5 inline-block w-1.5 h-1.5 rounded-full shrink-0 ${
          tone === 'positive' ? 'bg-emerald-500' : 'bg-red-500'
        }`}
      />
      <span>{children}</span>
    </li>
  );
}

function ContactItem({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-white dark:bg-dark-primary border border-primary-500/20 text-primary-500 shrink-0">
        <Icon className="text-base" />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-gray-400 mb-0.5">{label}</p>
        <p className="text-sm font-medium text-gray-800 dark:text-gray-100 break-words">
          {children}
        </p>
      </div>
    </div>
  );
}

function Divider() {
  return <div className="h-px bg-gray-100 dark:bg-gray-800" />;
}