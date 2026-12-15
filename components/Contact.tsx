import { Mail } from "lucide-react";
import { SITE } from "@/lib/site";
import { Container } from "./ui";
import { Reveal } from "./motion";
import EnquiryForm from "./EnquiryForm";

const chip = "grid h-11 w-11 place-items-center rounded-xl bg-white/10 text-mint";

export default function Contact() {
  return (
    <section id="contact" className="on-navy section bg-navy text-white">
      <Container className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <Reveal className="lg:pt-4">
          <p className="eyebrow">Start a project</p>
          <h2 className="headline">Tell us what to build.</h2>
          <p className="lede mt-5 max-w-md">
            We reply within one business day and set up a free discovery call. You leave with a clear next step, hire us or not.
          </p>

          <ul className="mt-8 space-y-4">
            <li className="flex items-center gap-4">
              <span className={chip}>
                <Mail size={20} aria-hidden="true" />
              </span>
              <a href={`mailto:${SITE.email}`} className="font-semibold hover:underline">
                <span className="sr-only">Email: </span>
                {SITE.email}
              </a>
            </li>
          </ul>
        </Reveal>

        <Reveal delay={0.1}>
          <EnquiryForm className="rounded-tile bg-white p-6 sm:p-8" />
        </Reveal>
      </Container>
    </section>
  );
}
