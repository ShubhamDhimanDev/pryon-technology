"use client";

import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";
import { PROJECTS } from "@/lib/site";
import { Container, PrimaryButton, TextLink } from "./ui";

const [sessionora, ecommify, restaurant] = PROJECTS;

/** A product screenshot in a plain window frame. */
function Screen({
  project,
  sizes,
  className = "",
  captionClass = "",
  main = false,
}: {
  project: (typeof PROJECTS)[number];
  sizes: string;
  className?: string;
  captionClass?: string;
  main?: boolean;
}) {
  return (
    <figure className={className}>
      <div className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_32px_64px_-36px_rgba(11,31,58,0.4)]">
        <div aria-hidden="true" className="flex gap-1.5 border-b border-line px-3 py-2.5">
          <span className="h-2 w-2 rounded-full bg-line" />
          <span className="h-2 w-2 rounded-full bg-line" />
          <span className="h-2 w-2 rounded-full bg-line" />
        </div>
        <div className="relative aspect-[4/3]">
          <Image
            src={project.screen}
            alt={project.screenAlt}
            fill
            sizes={sizes}
            loading={main ? "eager" : "lazy"}
            fetchPriority={main ? "high" : "auto"}
            className="object-cover object-top"
          />
        </div>
      </div>
      <figcaption className={"mt-3 text-sm leading-snug text-slate " + captionClass}>
        <span className="font-semibold text-navy">{project.name}</span>
        <span className="block">{project.kind}</span>
      </figcaption>
    </figure>
  );
}

/** Wide stage of products; eases up to full size over the first bit of scrolling. */
function ProductStage() {
  const { scrollY } = useScroll();
  const scale = useTransform(scrollY, [0, 420], [0.92, 1]);

  return (
    <div className="lift-in mt-12 lg:mt-14" style={{ animationDelay: "0.2s" }}>
      <Container>
        <motion.div
          style={{ scale }}
          className="origin-top rounded-tile bg-mist px-4 py-6 motion-reduce:!transform-none sm:px-8 sm:py-8 lg:px-10 lg:py-10"
        >
          <div className="grid grid-cols-2 gap-4 lg:relative lg:block lg:aspect-[16/8.3]">
            <Screen
              project={sessionora}
              main
              sizes="(min-width:1280px) 660px, (min-width:1024px) 52vw, 90vw"
              className="col-span-2 lg:absolute lg:left-[21%] lg:top-0 lg:z-10 lg:w-[58%]"
              captionClass="lg:text-center"
            />
            <Screen
              project={ecommify}
              sizes="(min-width:1280px) 380px, (min-width:1024px) 30vw, 45vw"
              className="lg:absolute lg:left-0 lg:top-[14%] lg:w-[33%]"
            />
            <Screen
              project={restaurant}
              sizes="(min-width:1280px) 380px, (min-width:1024px) 30vw, 45vw"
              className="lg:absolute lg:right-0 lg:top-[14%] lg:w-[33%]"
              captionClass="lg:text-right"
            />
          </div>
        </motion.div>
      </Container>
    </div>
  );
}

export default function Hero() {
  return (
    <section id="top" aria-labelledby="hero-title" className="overflow-hidden pb-12 pt-12 sm:pt-16 lg:pb-16">
      <Container className="text-center">
        <h1 id="hero-title" className="display mx-auto max-w-5xl">
          <span className="line-mask">
            <span className="line-rise">Technology that moves</span>
          </span>{" "}
          <span className="line-mask">
            <span className="line-rise" style={{ animationDelay: "0.1s" }}>
              business forward.
            </span>
          </span>
        </h1>
        <p className="fade-up lede mx-auto mt-7 max-w-2xl" style={{ animationDelay: "0.25s" }}>
          We build websites, Shopify stores, custom software and AI automation, and make them easy to find on Google and in
          AI answers.
        </p>
        <div
          className="fade-up mt-9 flex flex-col items-center justify-center gap-5 sm:flex-row sm:gap-8"
          style={{ animationDelay: "0.35s" }}
        >
          <PrimaryButton href="#contact" variant="gradient">
            Start a project
          </PrimaryButton>
          <TextLink href="#solutions">See what we build</TextLink>
        </div>
      </Container>
      <ProductStage />
    </section>
  );
}
