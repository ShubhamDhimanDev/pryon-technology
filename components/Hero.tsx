"use client";

import { motion, useScroll, useTransform } from "motion/react";
import { Container, PrimaryButton, TextLink } from "./ui";
import ProjectCarousel from "./ProjectCarousel";

/** Wide stage of products as a 3D carousel; eases up to full size over the first bit of scrolling. */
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
          <ProjectCarousel />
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
