import Image from "next/image";
import { WHY } from "@/lib/site";
import { Container, Icon, SectionHead } from "./ui";
import { ClipReveal, Reveal } from "./motion";
import VitalsGauges from "./Vitals";

const why = (icon: (typeof WHY)[number]["icon"]) => WHY.find((w) => w.icon === icon)!;

const tileTitle = "text-2xl font-semibold leading-tight tracking-tight";

function Copy({ title, desc, onDark = false }: { title: string; desc: string; onDark?: boolean }) {
  return (
    <>
      <h3 className={tileTitle}>{title}</h3>
      <p className={"mt-3 max-w-md leading-relaxed " + (onDark ? "text-white/75" : "text-slate")}>{desc}</p>
    </>
  );
}

/** "Why Pryon": six reasons as a tile grid, with the speed targets as the proof tile. */
export default function Bento() {
  const team = why("layers");
  const own = why("key");
  const found = why("search");
  const plain = why("message");
  const support = why("life-buoy");

  return (
    <section id="why" className="section">
      <Container>
        <SectionHead
          center
          eyebrow="Why Pryon"
          title="One team. Everything that matters."
          desc="We lead with your business problem, not the buzzword, and pick the technology that solves it."
        />

        <div className="mt-14 grid gap-4 lg:mt-16 lg:grid-cols-12 lg:gap-5">
          {/* one team */}
          <Reveal className="relative flex min-h-[26rem] items-end overflow-hidden rounded-tile bg-navy text-white lg:col-span-7">
            <ClipReveal className="absolute inset-0">
              <Image src="/images/why-team.jpg" alt="" fill sizes="(min-width:1024px) 58vw, 94vw" className="object-cover object-[center_20%]" />
            </ClipReveal>
            <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/40 to-transparent" />
            <div className="relative p-7 sm:p-9">
              <Copy title={team.title} desc={team.desc} onDark />
            </div>
          </Reveal>

          {/* ownership */}
          <Reveal delay={0.08} className="flex flex-col overflow-hidden rounded-tile bg-mist lg:col-span-5">
            <div className="p-7 sm:p-9">
              <Copy title={own.title} desc={own.desc} />
            </div>
            <div className="relative mt-auto aspect-[16/10]">
              <Image
                src="/images/bento-ownership.jpg"
                alt=""
                fill
                sizes="(min-width:1024px) 40vw, 94vw"
                className="object-cover [mask-image:linear-gradient(to_bottom,transparent,black_5%)]"
              />
            </div>
          </Reveal>

          {/* speed targets */}
          <Reveal className="rounded-tile bg-mist p-7 sm:p-9 lg:col-span-8">
            <Copy
              title="Fast by default"
              desc="We build and test against Google's published “good” thresholds for Core Web Vitals."
            />
            <VitalsGauges />
          </Reveal>

          {/* search */}
          <Reveal delay={0.08} className="on-navy flex flex-col justify-between gap-10 rounded-tile bg-navy p-7 text-white sm:p-9 lg:col-span-4">
            <p aria-hidden="true" className="text-5xl font-bold leading-none tracking-tight xl:text-6xl">
              SEO
              <span className="block text-mint">+ AEO</span>
            </p>
            <div>
              <Copy title={found.title} desc={found.desc} onDark />
            </div>
          </Reveal>

          {/* plain language */}
          <Reveal className="grid overflow-hidden rounded-tile bg-mist sm:grid-cols-2 lg:col-span-7">
            <div className="self-center p-7 sm:p-9">
              <Copy title={plain.title} desc={plain.desc} />
            </div>
            <ClipReveal className="relative min-h-56">
              <Image
                src="/images/why-detail.jpg"
                alt=""
                fill
                sizes="(min-width:1024px) 30vw, (min-width:640px) 47vw, 94vw"
                className="object-cover"
              />
            </ClipReveal>
          </Reveal>

          {/* support */}
          <Reveal delay={0.08} className="flex flex-col justify-between gap-10 rounded-tile bg-mist p-7 sm:p-9 lg:col-span-5">
            <Icon name="life-buoy" size={40} className="text-blue" />
            <div>
              <Copy title={support.title} desc={support.desc} />
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
