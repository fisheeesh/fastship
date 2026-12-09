import { Link } from "react-router"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "~/components/ui/accordion"
import { BlurFade } from "~/components/ui/blur-fade"

const QUESTIONS = [
  {
    q: "How quickly will my parcel arrive?",
    a: "Fast. The moment you create a shipment it's handed to a local delivery partner and gets an estimated delivery date, usually within three days. If anything changes, your customer hears about it right away.",
  },
  {
    q: "Do my customers need to download anything?",
    a: "Not a thing. They get a tracking link by email and can follow their parcel from any browser. No app, no account, no password to remember.",
  },
  {
    q: "How is a delivery partner chosen?",
    a: "Automatically. FastShip finds a partner who delivers to your customer's zip code and still has room for one more parcel, so you never have to make a single phone call.",
  },
  {
    q: "What is the delivery code for?",
    a: "Peace of mind. When a parcel heads out, your customer receives a 6-digit code. The rider only marks it delivered after hearing the right code at the door, so every parcel ends up in the right hands.",
  },
  {
    q: "Can I cancel a shipment?",
    a: "Yes, any time before it's delivered. Your customer gets a short email straight away, so nobody is left waiting at the door.",
  },
  {
    q: "I deliver parcels. Can I join as a partner?",
    a: "Absolutely. Sign up as a delivery partner, choose the zip codes you cover and how many parcels you can carry, and new jobs start coming your way.",
  },
]

export function Faq() {
  return (
    <section id="faq" className="scroll-mt-20 bg-canvas px-5 py-20 md:px-8 md:py-28">
      <BlurFade inView offset={0} className="mx-auto max-w-xl text-center">
        <h2 className="text-3xl font-bold text-foreground md:text-[2.5rem] md:leading-tight">Frequently asked questions</h2>
        <p className="mt-4 text-balance text-muted-foreground">Everything you need to know before your first shipment.</p>
      </BlurFade>

      <BlurFade inView offset={0} delay={0.1} className="mx-auto mt-12 max-w-3xl">
        <Accordion type="single" collapsible defaultValue="item-0" className="gap-3">
          {QUESTIONS.map((item, index) => (
            <AccordionItem key={item.q} value={`item-${index}`} className="rounded-2xl border-none bg-card px-6">
              <AccordionTrigger>{item.q}</AccordionTrigger>
              <AccordionContent>{item.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </BlurFade>

      <p className="mt-10 text-center text-sm text-muted-foreground">
        Still curious?{" "}
        <Link to="/#contact" className="font-semibold text-navy hover:underline">
          Ask us anything
        </Link>
      </p>
    </section>
  )
}
