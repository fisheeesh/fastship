import { ArrowRight } from "lucide-react"
import { Link } from "react-router"

import { Blob, Cloud } from "~/components/marketing/blob"
import { ContactForm } from "~/components/marketing/contact-form"
import { Faq } from "~/components/marketing/faq"
import { PhoneMockup } from "~/components/marketing/phone-mockup"
import { CreateShipmentArt, DoorstepArt, MatchPartnerArt } from "~/components/brand/illustrations"
import { ScrollToTop } from "~/components/marketing/scroll-to-top"
import { SiteFooter } from "~/components/marketing/site-footer"
import { SiteHeader } from "~/components/marketing/site-header"
import { BlurFade } from "~/components/ui/blur-fade"
import { Button } from "~/components/ui/button"
import { Highlighter } from "~/components/ui/highlighter"

import type { Route } from "./+types/home"

export function meta({}: Route.MetaArgs) {
  return [
    { title: "FastShip ~ Delivering happiness, fast as a flash" },
    {
      name: "description",
      content:
        "Fast, friendly parcel delivery for online sellers. Ship with FastShip and your customers get their orders sooner, and keep coming back for more.",
    },
  ]
}

const PROCESS = [
  {
    art: CreateShipmentArt,
    title: "Create a shipment",
    body: "Tell us what's in the box and where it's going. Your customer gets a tracking link before you've even taped it shut.",
  },
  {
    art: MatchPartnerArt,
    title: "We find the rider",
    body: "A local delivery partner who knows the neighbourhood picks it up. No calls, no spreadsheets, no waiting around.",
  },
  {
    art: DoorstepArt,
    title: "Delivered in a flash",
    body: "Your customer shares a one-time code with the rider at the door, so every single parcel ends up in the right hands.",
  },
]

function Reveal({ children, delay, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  return (
    <BlurFade inView offset={0} delay={delay} className={className}>
      {children}
    </BlurFade>
  )
}

function SectionTitle({ title, body }: { title: string; body: string }) {
  return (
    <Reveal className="mx-auto max-w-xl text-center">
      <h2 className="text-3xl font-bold text-foreground md:text-[2.5rem] md:leading-tight">{title}</h2>
      <p className="mt-4 text-balance text-muted-foreground">{body}</p>
    </Reveal>
  )
}

function FeatureCopy({
  title,
  body,
  cta,
}: {
  title: string
  body: string
  cta: { label: string; to: string }
}) {
  return (
    <Reveal className="max-w-lg">
      <h2 className="text-3xl leading-tight font-bold text-balance text-foreground md:text-[2.5rem]">{title}</h2>
      <p className="mt-5 max-w-md leading-relaxed text-muted-foreground">{body}</p>
      <Button asChild size="lg" className="mt-8">
        <Link to={cta.to}>
          {cta.label} <ArrowRight data-icon="inline-end" />
        </Link>
      </Button>
    </Reveal>
  )
}

function Hero() {
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pt-12 pb-20 md:grid-cols-[1.05fr_1fr] md:px-8 md:pt-20 md:pb-28">
      <div className="max-w-xl">
        <h1 className="text-[2.6rem] leading-[1.12] font-bold text-foreground md:text-[3.25rem]">
          Delivering happiness, fast as a{" "}
          <Highlighter action="underline" color="#E8193C" strokeWidth={3} iterations={2} padding={1} animationDuration={700}>
            <span className="text-navy">flash</span>
          </Highlighter>
        </h1>
        <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
          Great products deserve a great arrival. Ship with FastShip and your customers get their orders
          sooner, smile wider and keep coming back for more.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-4">
          <Button asChild size="lg" variant="brand">
            <Link to="/signup">Get started</Link>
          </Button>
          <Button asChild size="lg">
            <Link to="/track">Track a package</Link>
          </Button>
        </div>
      </div>

      <div className="relative flex min-h-[340px] items-end justify-center md:min-h-[460px]">
        <Blob className="inset-x-6 top-0 h-full w-[calc(100%-3rem)] text-sky-100" />
        <Cloud className="top-6 left-10 w-24 text-white dark:hidden" />
        <Cloud className="top-16 right-6 w-16 text-white dark:hidden" />
        <img
          src="/illustrations/hero-delivery.svg"
          alt="A courier delivering a parcel to a customer's front door"
          className="relative w-[88%] max-w-[520px]"
        />
      </div>
    </section>
  )
}

function Process() {
  return (
    <section id="process" className="scroll-mt-20 px-5 py-20 md:px-8 md:py-28">
      <SectionTitle
        title="The process is easy"
        body="Three steps from checkout to doorstep, with your customer smiling the whole way."
      />
      <div className="mx-auto mt-14 grid max-w-5xl gap-6 md:grid-cols-3">
        {PROCESS.map(({ art: Art, title, body }, index) => (
          <Reveal key={title} delay={0.1 * index}>
            <article className="h-full rounded-2xl border bg-card px-7 pt-8 pb-9 text-center">
              <Art className="mx-auto max-w-[220px]" />
              <h3 className="mt-6 text-lg font-bold text-foreground">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{body}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <div className="bg-background">
      <SiteHeader />

      <main>
        <Hero />
        <Process />

        <section
          id="features"
          className="mx-auto grid max-w-6xl scroll-mt-20 items-center gap-16 px-5 py-20 md:grid-cols-2 md:px-8 md:py-28"
        >
          <PhoneMockup />
          <FeatureCopy
            title="Our app will make your life a lot easier"
            body="Every order, every status and every delivery date on one clean dashboard. Spend less time chasing parcels and more time growing your shop."
            cta={{ label: "Open the dashboard", to: "/login" }}
          />
        </section>

        <section className="mx-auto grid max-w-6xl items-center gap-16 px-5 py-20 md:grid-cols-2 md:px-8 md:py-28">
          <FeatureCopy
            title="Follow your package all the way to your door step"
            body="No more “where is my order?” messages. Your customers follow every step of the journey, from your shelf to their front door, without installing a thing."
            cta={{ label: "Track a package", to: "/track" }}
          />
          <div className="relative flex min-h-[320px] items-end justify-center md:min-h-[400px]">
            <Blob shape="hill" className="inset-0 h-full w-full text-sky-100" />
            <Cloud className="top-10 left-16 w-20 text-white dark:hidden" />
            <Cloud className="top-4 right-20 w-14 text-white dark:hidden" />
            <img
              src="/illustrations/scooter.svg"
              alt="A rider on a scooter carrying a parcel"
              className="relative w-[92%] max-w-[500px]"
            />
          </div>
        </section>

        <section
          id="partners"
          className="mx-auto grid max-w-6xl scroll-mt-20 items-center gap-16 px-5 py-20 md:grid-cols-2 md:px-8 md:py-28"
        >
          <div className="relative order-2 flex min-h-[320px] items-center justify-center md:order-1 md:min-h-[400px]">
            <div className="absolute inset-x-10 inset-y-2 rounded-full bg-sky-100" />
            <img
              src="/illustrations/logistics.svg"
              alt="A delivery partner pushing a trolley stacked with parcels"
              className="relative w-full max-w-[520px]"
            />
          </div>
          <div className="order-1 md:order-2">
            <FeatureCopy
              title="Receive your products in a hassle-free way"
              body="Ride with us on your own terms. Pick the neighbourhoods you know best, choose how many parcels you carry, and we'll send the deliveries your way."
              cta={{ label: "Become a delivery partner", to: "/signup?role=partner" }}
            />
          </div>
        </section>

        <Faq />

        <section id="contact" className="scroll-mt-20 px-5 pt-20 pb-28 md:px-8">
          <SectionTitle title="Contact us" body="Questions about FastShip, or want a walkthrough? Send us a note." />
          <Reveal delay={0.1}>
            <ContactForm />
          </Reveal>
        </section>
      </main>

      <SiteFooter />
      <ScrollToTop />
    </div>
  )
}
