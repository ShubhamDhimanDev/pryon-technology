import { Container, PrimaryButton } from "./ui";

const TONES = {
  light: { band: "", note: "text-slate", button: "navy" },
  mist: { band: "bg-mist", note: "text-slate", button: "navy" },
  navy: { band: "on-navy bg-navy text-white", note: "text-white/70", button: "light" },
} as const;

/**
 * The call-to-action that closes a homepage section: it takes the visitor to the enquiry form.
 * `tone` should match the background of the section it follows, so the two read as one block.
 */
export default function SectionCta({ tone = "light" }: { tone?: keyof typeof TONES }) {
  const t = TONES[tone];
  return (
    <div className={`py-10 lg:py-12 ${t.band}`}>
      <Container className="flex flex-col items-center gap-3 text-center">
        <PrimaryButton href="#contact" variant={t.button}>
          Get Free Consultation
        </PrimaryButton>
        <p className={`text-sm ${t.note}`}>Fill in the form and we reply within one business day.</p>
      </Container>
    </div>
  );
}
