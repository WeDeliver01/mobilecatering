// Default site copy and legal documents. These seed the database once; after that
// Admin > Settings is the source of truth.
//
// Format: blank line between blocks, "## " heading, "- " bullet, "! " key clause that must
// stand out (CPA s49 requires liability terms to be conspicuous). {{tokens}} are filled from
// Business details and pricing; a line whose token has no value yet is left out.

export interface ContentDoc { slug: string; title: string; body: string }

export const POLICIES: { slug: string; name: string; summary: string }[] = [
  { slug: "terms", name: "Terms of hire", summary: "What you and we agree to when you book." },
  { slug: "cancellations", name: "Cancellations and refunds", summary: "Changing plans, refunds and how long they take." },
  { slug: "privacy", name: "Privacy policy", summary: "What we collect, why, and your rights under POPIA." },
  { slug: "cookies", name: "Cookie policy", summary: "The short version: we do not track you." },
  { slug: "paia", name: "PAIA manual", summary: "How to request access to records we hold." },
];

const TERMS = `These terms apply when you hire equipment from {{legalName}}, trading as {{tradingName}} ("we", "us"). "You" means the person or business making the booking. Please read them before you book, especially the highlighted clauses.

## 1. Who we are

- Legal name: {{legalName}}
- Trading as: {{tradingName}}
- Registration number: {{registrationNumber}} (registered in South Africa)
- Directors: {{directors}}
- VAT number: {{vatNumber}}
- Physical address, where we also accept legal documents: {{address}}
- Phone: {{phone}}
- Email: {{email}}
- Website: {{site}}

## 2. Quotes and prices

All prices are in South African rand. Before you confirm, we show you the full price: the hire charge for each item, delivery, setup and collection, and any extra you have chosen.

Hire is charged per day from the delivery date to the collection date, with a minimum of one day. Delivery is a base fee of {{baseFee}} plus {{ratePerKm}} per kilometre from our depot. If we cannot calculate the distance to your address, only the base fee is charged.

A saved quote is valid until the date shown on it. It does not reserve equipment.

## 3. Booking and payment

You can review your order and correct mistakes before you confirm it. Your booking is confirmed once we have received payment. Until then we hold your dates, but if payment does not arrive we may contact you and release them.

You can pay by the methods shown at checkout. For a bank transfer, use your booking reference and email your proof of payment to {{email}}. We confirm your booking once the payment shows in our account. If we offer card payments, the payment provider handles them on its own secure page, and we never see or store your card details.

Your quote, the terms you agreed to, and your invoice each have their own web page, which you can save or print. Please keep copies for your records.

## 4. Delivery, setup and collection

We deliver, set up and collect within Gauteng on the dates you book. The times you choose are targets, and we will contact you if we expect to be late.

You need to make sure that:

- the address is correct and someone is there to receive the equipment
- there is safe, legal access for a vehicle and trailer, and firm, level ground
- you have permission from the property owner, and any permits your event needs
- the power, water or drainage that the equipment needs is available

If we cannot deliver because one of these was not in place, we may charge the reasonable cost of the wasted trip.

## 5. Using the equipment

- Use it only for its normal purpose and follow the instructions we give you.
- Do not move, tow, alter or repair it, or hire it to someone else, without our agreement.
- Make sure food safety, gas, electrical and fire rules are followed at your event.
- Tell us immediately if something is not working, so that we can repair or replace it.

## 6. Your responsibility for the equipment

! While the equipment is with you, from delivery until we collect it, you are responsible for looking after it. If it is lost, stolen or damaged in that time, you may have to pay the reasonable cost of repair, or its replacement value if it cannot be repaired. You are not responsible for fair wear and tear, for faults that were already there, or for damage that we cause.

We will show you evidence of the damage and what it cost before asking you to pay.

## 7. Optional damage waiver

You can add a damage waiver for {{waiverFee}} per booking. It is optional and is never added unless you choose it.

! With the waiver, you do not pay for accidental damage to the equipment while it is on site. The waiver is not insurance. It does not cover theft or loss, deliberate damage, misuse, or damage caused by gross negligence or by breaking section 5.

## 8. If something goes wrong

If the equipment is not what you booked, or is not in good working order, tell us as soon as you can. We will repair it, replace it, or refund you for what you could not use. This is in addition to your rights under the Consumer Protection Act.

! We are not responsible for losses that we did not cause and could not reasonably have prevented, such as those caused by weather, load shedding, venue problems or other suppliers. Nothing in these terms limits our liability for our gross negligence, for harm caused by unsafe or defective equipment, or for anything the law does not allow us to limit.

! Trailers, tents and catering equipment can cause serious injury if misused. Keep children supervised around them, keep tent anchors in place, clear a tent in strong wind or lightning, and keep heat sources away from tent walls.

## 9. Cancelling or changing a booking

Our Cancellations and refunds policy is part of these terms. It explains what you pay if you cancel, and what happens if we do.

## 10. Your information

We use your personal information as explained in our Privacy policy.

## 11. Complaints

Please contact us first: {{contact}}. We will acknowledge your complaint and try to resolve it with you.

If we cannot resolve it, you can contact:

- Consumer Goods and Services Ombud: 0860 000 272, info@cgso.org.za, www.cgso.org.za
- National Consumer Commission: www.thencc.org.za

## 12. The law that applies

South African law applies to these terms. If a clause is found to be unenforceable, the rest still applies. We may update these terms, but the version you agreed to when you booked is the one that applies to that booking.`;

const CANCELLATIONS = `Plans change. This policy explains what happens if you or we need to cancel. It forms part of our Terms of hire.

## How to cancel or change a booking

Contact us with your booking reference: {{contact}}. The notice period is counted from when we receive your message to your delivery date.

If you want to move your booking to other dates, ask us first. If the equipment is available, we will move it at no charge when you give us at least 7 days' notice.

## If you cancel

! The Consumer Protection Act allows a reasonable charge when an advance booking is cancelled. Ours depends on how much notice you give us:

- 14 days or more: no charge
- 7 to 13 days: 25% of the hire charge
- 2 to 6 days: 50% of the hire charge
- Less than 2 days: 75% of the hire charge

If we manage to hire the same equipment to someone else for your dates, we will reduce or waive this charge. If we have not yet set out to deliver, your delivery fee and damage waiver are refunded in full.

We do not charge a cancellation fee if the booking cannot go ahead because the person it was made for has died or been hospitalised. We may ask for reasonable proof.

## If we cancel

If we cannot supply what you booked, we will tell you as soon as we know and offer you a suitable alternative. If you do not want it, we will refund everything you paid. This does not affect your other rights under the Consumer Protection Act.

## Online cooling-off period

The Electronic Communications and Transactions Act gives consumers a seven-day cooling-off period for many online purchases. It excludes certain services booked for a specific date or period. Where that exclusion does not apply to your booking, you may cancel within seven days of booking at no charge, unless the hire began within that time with your consent.

## How refunds are paid

We refund to the payment method you used, or by bank transfer if that is not possible. We aim to pay refunds within 10 business days of agreeing the amount, and always within any period the law requires. Your bank may take a few more days to show it.`;

const PRIVACY = `This policy explains how {{legalName}}, trading as {{tradingName}}, uses your personal information and what your rights are under the Protection of Personal Information Act 4 of 2013 (POPIA).

## Who is responsible

- Responsible party: {{legalName}}
- Information Officer: {{informationOfficer}}
- Address: {{address}}
- Email: {{email}}
- Phone: {{phone}}

## What we collect and why

- Name, contact number and email: to prepare your quote, manage your booking and contact you about it.
- Delivery and billing address: to calculate delivery, deliver and collect, and issue your invoice.
- Event type, dates, times and site contact: to plan the delivery. Please make sure your site contact is happy for you to share their details.
- Payment reference, amount, status and any proof of payment you send us: to confirm payment and keep accounts. We do not receive your card number.
- Your agreement to our terms, including your signature if you sign on screen, and the time: to keep a record of what was agreed.
- Technical logs such as IP address: to keep the site secure and limit abuse.

We collect this from you directly. The fields marked as required are needed to supply the service, and without them we cannot make a booking. We do not ask for special personal information, and our service is not aimed at children.

## Our legal basis

We use your information to enter into and carry out our agreement with you, to meet legal duties such as tax record keeping, and for our legitimate interest in running a secure business.

## Marketing

We do not send marketing because you made a booking or saved a quote. If we ever want to, we will ask for your consent first, and you will be able to stop it at any time.

## Who we share it with

We do not sell your information. We share only what is needed with:

- our bank, and an online payment provider if you pay through one
- our email provider, Resend, which delivers your quote, booking and invoice emails
- Geoapify, which receives the address you type so that it can suggest addresses and work out the delivery distance
- our website hosting provider
- drivers and staff who deliver to you
- authorities, where the law requires it

## Information sent outside South Africa

Some of these providers store information outside South Africa, including in the United States and the European Union. We use providers that are bound by data protection law or contracts offering protection similar to POPIA.

## How long we keep it

We keep booking, payment and invoice records for at least five years, as tax law requires. Quotes that do not become bookings are kept only as long as we need them. After that we delete information or remove the details that identify you.

## How we protect it

The site uses encrypted connections, access to customer records is restricted to authorised staff, and we collect only what we need. If your information is ever accessed unlawfully, we will notify you and the Information Regulator as POPIA requires.

Your quote, booking record and invoice open from private links. Anyone with a link can view that page, so share it only with people you trust.

## Your rights

You can ask us to:

- tell you what information we hold about you and give you a copy
- correct or delete information that is wrong, out of date or no longer needed
- stop using your information, where you have reasonable grounds to object

Contact us to make a request: {{contact}}. We may need to confirm your identity first.

## Complaints

If you are not happy with how we handle your information, please tell us. You can also complain to the Information Regulator:

- Woodmead North Office Park, 54 Maxwell Drive, Woodmead, Johannesburg, 2191
- Phone: 010 023 5200 or 0800 017 160
- Email: POPIAComplaints@inforegulator.org.za
- Website: www.inforegulator.org.za`;

const COOKIES = `Cookies are small files that a website stores on your device. We keep ours to the minimum.

## If you are a customer

We do not set any cookies when you browse, get a quote or book. We do not use analytics, advertising or social media trackers. That is why you do not see a cookie banner here.

## If you are our staff

Signing in to the admin area sets one cookie, mossannah_admin_session. It keeps the administrator signed in, expires after 12 hours, and is strictly necessary for that area to work.

## When you pay

If you pay through an online payment provider, you leave our site for its payment page. It may set its own cookies there, which are covered by its own policy.

## Changes

If we ever add cookies that are not strictly necessary, we will update this page and ask for your consent first.

Questions? Contact us: {{contact}}.`;

const PAIA = `This manual is published under section 51 of the Promotion of Access to Information Act 2 of 2000 (PAIA). It explains what records {{legalName}} holds and how to ask for access to them.

## 1. Contact details

- Name of body: {{legalName}}, trading as {{tradingName}}
- Registration number: {{registrationNumber}}
- Head of the body: {{directors}}
- Information Officer: {{informationOfficer}}
- Physical address: {{address}}
- Phone: {{phone}}
- Email: {{email}}
- Website: {{site}}

## 2. The Regulator's guide

The Information Regulator publishes a guide on how to use PAIA, in all official languages. You can get it from www.inforegulator.org.za or by emailing enquiries@inforegulator.org.za. You can also ask us for a copy.

## 3. Records available without a request

- The information on this website, including prices and descriptions of our equipment
- Our terms of hire, cancellations and refunds policy, privacy policy, cookie policy and this manual

## 4. Records we hold under other laws

Where they apply to us, we keep records required by laws such as:

- Companies Act 71 of 2008
- Income Tax Act 58 of 1962, Value-Added Tax Act 89 of 1991 and Tax Administration Act 28 of 2011
- Consumer Protection Act 68 of 2008
- Electronic Communications and Transactions Act 25 of 2002
- Protection of Personal Information Act 4 of 2013
- Basic Conditions of Employment Act 75 of 1997 and related employment laws
- Occupational Health and Safety Act 85 of 1993
- National Road Traffic Act 93 of 1996

## 5. Subjects and categories of records

- Company: incorporation documents, statutory registers and resolutions
- Finance: accounting records, invoices, bank and tax records
- Customers: quotes, bookings, signed terms, payments and correspondence
- Equipment: asset registers, licences, maintenance and delivery records
- Suppliers: contracts, orders and invoices
- Staff, where applicable: employment contracts, payroll and leave records

A record being listed here does not mean that access will be given. Each request is considered under PAIA.

## 6. How we process personal information

- Purpose: quoting, booking, delivering and invoicing hires, and meeting legal duties
- People concerned: customers, their site contacts, suppliers and staff
- Information: names, contact details, addresses, booking, payment and agreement records
- Recipients: payment, email, mapping and hosting providers, delivery staff, and authorities where required
- Transfers outside South Africa: some service providers store information abroad, including in the United States and the European Union
- Security: encrypted connections, restricted access and limited collection

Our Privacy policy has more detail.

## 7. How to request a record

Complete Form 2, available from www.inforegulator.org.za, and send it to our Information Officer using the details above. Please:

- give enough detail for us to identify you and the record
- say how you would like to receive it
- explain which right you want to exercise or protect, and why you need the record for that
- include proof of authority if you are asking on someone else's behalf

We will reply within 30 days, unless PAIA allows us to extend that period. Prescribed fees may apply, and we will tell you about them first. You do not need to pay to ask whether we hold personal information about you.

## 8. If we refuse

We will give you reasons. You can complain to the Information Regulator at PAIAComplaints@inforegulator.org.za, or apply to a court, within the time limits set by PAIA.

## 9. Availability

This manual is available on this website, and at our physical address during office hours.`;

const ABOUT = `{{tradingName}} hires out the equipment that makes an outdoor event work: cold storage, kitchens, food warmers, toilets, marquee tents and seating.

We are based in Soshanguve and deliver across Gauteng, for weddings, markets, corporate days, funerals and community events. We bring the equipment to you, set it up, and come back to collect it when you are done.

You can see what is available for your dates and what it will cost before you commit to anything.`;

export const DEFAULT_CONTENT: ContentDoc[] = [
  { slug: "about", title: "Built around your event", body: ABOUT },
  { slug: "terms", title: "Terms of hire", body: TERMS },
  { slug: "cancellations", title: "Cancellations and refunds", body: CANCELLATIONS },
  { slug: "privacy", title: "Privacy policy", body: PRIVACY },
  { slug: "cookies", title: "Cookie policy", body: COOKIES },
  { slug: "paia", title: "PAIA manual", body: PAIA },
];

// Factual corrections to wording that is already in the live database. Only these exact
// sentences are swapped, so anything the business has rewritten is left alone.
export const CONTENT_CORRECTIONS: { slug: string; from: string; to: string }[] = [
  {
    slug: "terms",
    from: "You can pay by the methods shown at checkout. Card payments are handled by the payment provider on its own secure page. We never see or store your card details.",
    to: "You can pay by the methods shown at checkout. For a bank transfer, use your booking reference and email your proof of payment to {{email}}. We confirm your booking once the payment shows in our account. If we offer card payments, the payment provider handles them on its own secure page, and we never see or store your card details.",
  },
  {
    slug: "privacy",
    from: "- Payment reference, amount and status: to confirm payment and keep accounts. We do not receive your card number.",
    to: "- Payment reference, amount, status and any proof of payment you send us: to confirm payment and keep accounts. We do not receive your card number.",
  },
  {
    slug: "privacy",
    from: "- our payment providers, BobPay and Yoco, if you pay through them",
    to: "- our bank, and an online payment provider if you pay through one",
  },
  {
    slug: "privacy",
    from: "- our email provider, Brevo, which delivers",
    to: "- our email provider, Resend, which delivers",
  },
  {
    slug: "privacy",
    from: "outside South Africa, including in the European Union.",
    to: "outside South Africa, including in the United States and the European Union.",
  },
  {
    slug: "cookies",
    from: "If you choose BobPay or Yoco, you leave our site for their payment page. They may set their own cookies there, which are covered by their policies.",
    to: "If you pay through an online payment provider, you leave our site for its payment page. It may set its own cookies there, which are covered by its own policy.",
  },
  {
    slug: "paia",
    from: "store information abroad, including in the European Union",
    to: "store information abroad, including in the United States and the European Union",
  },
];

export function fillTokens(body: string, tokens: Record<string, string>): string {
  return body
    .split("\n")
    .filter((line) => Array.from(line.matchAll(/\{\{(\w+)\}\}/g)).every((m) => (tokens[m[1]] ?? "").trim() !== ""))
    .map((line) => line.replace(/\{\{(\w+)\}\}/g, (_, k: string) => tokens[k]))
    .join("\n");
}
