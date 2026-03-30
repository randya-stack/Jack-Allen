# WriteAI — AI Content Generator SaaS

A production-ready AI writing assistant SaaS built with Next.js, Claude AI, and Stripe.

## Monetization Model

| Tier | Price | Details |
|------|-------|---------|
| Free | $0 | 5 requests/day |
| Pro | $19/month | Unlimited requests, 2,000 word limit |
| Pay-as-you-go | $2 / 100 credits | No commitment, credits never expire |

**Unit Economics:**
- Claude Sonnet API cost: ~$0.003 per request (avg 500 tokens in/out)
- Pro margin: ~$19 - (100 req/mo × $0.003) = **~$18.70 margin/user/month**
- PAYG margin: $2.00 - (100 × $0.003) = **$1.70 margin per pack** (85%)

## Tech Stack

- **Frontend/Backend**: Next.js 14 (App Router)
- **AI**: Claude claude-sonnet-4-6 via Anthropic SDK
- **Payments**: Stripe (subscriptions + one-time)
- **Database**: File-based JSON (prototype) → swap for PostgreSQL in production
- **Styling**: Tailwind CSS

## Setup

1. Clone and install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in your keys:
   ```bash
   cp .env.example .env.local
   ```

3. Set up Stripe products:
   - Create a **Recurring Price** at $19/month → set `STRIPE_PRO_MONTHLY_PRICE_ID`
   - The PAYG plan uses dynamic pricing (no pre-created price needed)
   - Set up a webhook endpoint at `/api/webhook` for events:
     - `checkout.session.completed`
     - `customer.subscription.updated`
     - `customer.subscription.deleted`
     - `invoice.payment_failed`

4. Run development server:
   ```bash
   npm run dev
   ```

5. For Stripe webhooks locally:
   ```bash
   stripe listen --forward-to localhost:3000/api/webhook
   ```

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Landing page with pricing
│   ├── dashboard/page.tsx    # AI generation dashboard
│   ├── checkout/page.tsx     # Checkout redirect page
│   └── api/
│       ├── generate/route.ts # Claude AI endpoint
│       ├── user/route.ts     # User state endpoint
│       ├── checkout/route.ts # Stripe checkout creation
│       └── webhook/route.ts  # Stripe webhook handler
├── lib/
│   ├── anthropic.ts          # Claude client + prompts
│   ├── stripe.ts             # Stripe client + plans
│   ├── db.ts                 # User storage (file-based)
│   └── userId.ts             # Cookie-based user ID
```

## Production Roadmap

- [ ] Replace file DB with PostgreSQL (Supabase/Neon)
- [ ] Add real authentication (Clerk/NextAuth)
- [ ] Add email notifications (Resend)
- [ ] Add usage analytics dashboard
- [ ] Add team/workspace plans
- [ ] Add API access for developers
- [ ] Implement referral program
