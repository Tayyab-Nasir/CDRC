"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, ArrowDown } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { services, process } from "./content";

gsap.registerPlugin(ScrollTrigger);
const slugs = [
  "architecture",
  "interior-design",
  "fit-out-turnkey",
  "historic-preservation",
  "bespoke-details",
];
const disciplines = [
  {
    title: "Architecture",
    image: "pic4.jpg",
    caption: "Form & proportion",
    summary: "Buildings shaped around people, purpose and a sense of place.",
  },
  {
    title: "Interiors",
    image: "pic8.jpg",
    caption: "Material & light",
    summary:
      "Thoughtful interiors, from the feeling of a room to its smallest detail.",
  },
  {
    title: "Turnkey",
    image: "pic2.jpg",
    caption: "Vision & craft",
    summary:
      "One connected approach, bringing design and construction together.",
  },
];

export function Expertise({
  full = false,
  motion,
}: {
  full?: boolean;
  motion: boolean;
}) {
  const host = useRef<HTMLElement>(null);
  const [selected, setSelected] = useState("architecture");
  useEffect(() => {
    const sync = () => {
      const value = location.hash.slice(1);
      if (slugs.includes(value)) setSelected(value);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);
  useEffect(() => {
    const section = host.current;
    if (!section || !motion) return;
    const cards = section.querySelectorAll<HTMLElement>(".discipline-card");
    section.classList.add("expertise-enhanced");
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        }),
      { threshold: 0.12 },
    );
    cards.forEach((card) => observer.observe(card));
    const ctx = gsap.context(
      () =>
        cards.forEach((card) => {
          gsap.fromTo(
            card.querySelector(".discipline-photo"),
            { yPercent: -6 },
            {
              yPercent: 6,
              ease: "none",
              scrollTrigger: {
                trigger: card,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.8,
              },
            },
          );
          gsap.fromTo(
            card.querySelector(".discipline-title"),
            { y: 36 },
            {
              y: -25,
              ease: "none",
              scrollTrigger: {
                trigger: card,
                start: "top bottom",
                end: "bottom top",
                scrub: 1,
              },
            },
          );
        }),
      section,
    );
    return () => {
      observer.disconnect();
      ctx.revert();
      section.classList.remove("expertise-enhanced");
      cards.forEach((card) => card.classList.remove("is-revealed"));
    };
  }, [motion]);
  return (
    <section ref={host} id="expertise" className="expertise-showcase">
      <div className="discipline-heading">
        <span className="eyebrow">03 / OUR EXPERTISE</span>
        <h2 data-reveal>
          One vision.
          <br />
          <em>Every dimension.</em>
        </h2>
        <p data-reveal>
          Architecture. Interiors. Delivery.
          <br />
          Connected by a considered approach.
        </p>
      </div>
      <div className="discipline-grid">
        {disciplines.map((discipline, i) => (
          <article
            className="discipline-card"
            key={discipline.title}
            style={{ "--card-order": i } as React.CSSProperties}
            onPointerMove={(e) => {
              if (!motion || e.pointerType === "touch") return;
              const bounds = e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty(
                "--pointer-x",
                `${((e.clientX - bounds.left) / bounds.width) * 100}%`,
              );
              e.currentTarget.style.setProperty(
                "--pointer-y",
                `${((e.clientY - bounds.top) / bounds.height) * 100}%`,
              );
            }}
          >
            <div className="discipline-media">
              <img
                className="discipline-photo"
                src={`/images/${discipline.image}`}
                alt={`${services[i].title} from the CDRC project portfolio`}
                loading="lazy"
                width="1500"
                height="1000"
              />
            </div>
            <div className="discipline-scrim" />
            <div className="discipline-top">
              <span>0{i + 1}</span>
              <span>{discipline.caption}</span>
              <ArrowUpRight size={22} />
            </div>
            <div className="discipline-title">
              <h3>{discipline.title}</h3>
            </div>
            <div className="discipline-bottom">
              <p>{discipline.summary}</p>
              <Link
                className="discipline-link"
                href={`/services#${slugs[i]}`}
                onClick={() => full && setSelected(slugs[i])}
              >
                Explore {discipline.title.toLowerCase()}
                <ArrowUpRight size={19} />
              </Link>
            </div>
          </article>
        ))}
      </div>
      {full ? (
        <div className="discipline-details">
          <span className="eyebrow">A CLOSER LOOK / OUR SERVICES</span>
          <Accordion
            type="single"
            value={selected}
            onValueChange={setSelected}
            collapsible
          >
            {services.map((service, i) => (
              <AccordionItem
                className="service-row"
                id={slugs[i]}
                key={service.title}
                value={slugs[i]}
              >
                <AccordionTrigger>
                  <span className="service-number">0{i + 1}</span>
                  <span>{service.title}</span>
                </AccordionTrigger>
                <AccordionContent>
                  <p>{service.text}</p>
                  <p className="service-details">{service.details}</p>
                  <Link className="text-link" href="/contact">
                    Discuss your project
                    <ArrowUpRight size={20} />
                  </Link>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      ) : (
        <div className="discipline-specialisms">
          <div>
            <span className="eyebrow">BEYOND THE EXPECTED</span>
            <p>
              Care in every detail.
              <br />
              <em>Character in every space.</em>
            </p>
          </div>
          {services.slice(3).map((service, i) => (
            <Link
              key={service.title}
              href={`/services#${slugs[i + 3]}`}
              className="specialism-link"
            >
              <span className="specialism-index">0{i + 4}</span>
              <h3>{service.title}</h3>
              <p>{service.details}</p>
              <ArrowUpRight />
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

const scenes = [
  {
    image: "slide-about-1.jpg",
    alt: "Architectural drawings and the design planning process",
    label: "The conversation",
    detail: "Your ideas. Your requirements. Your space.",
  },
  {
    image: "pic4.jpg",
    alt: "Architectural form from the City Business Center project",
    label: "The possibilities",
    detail: "Concepts. Spatial planning. Visualisation.",
  },
  {
    image: "pic9.jpg",
    alt: "Material and interior details from the London residence",
    label: "The craftsmanship",
    detail: "Materials. Furniture. Light.",
  },
  {
    image: "pic7.jpg",
    alt: "The London residence interior from CDRC's project portfolio",
    label: "The realisation",
    detail: "Collaboration. Implementation. Care.",
  },
];

export function Process({ motion }: { motion: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [scrubbed, setScrubbed] = useState(false);
  useEffect(() => {
    const root = track.current;
    if (!root || !motion) return;
    const media = gsap.matchMedia();
    media.add("(min-height: 600px)", () => {
      root.classList.add("is-scrubbed");
      setScrubbed(true);
      const panels = gsap.utils.toArray<HTMLElement>(
        root.querySelectorAll(".process-scene"),
      );
      gsap.set(panels.slice(1), { autoAlpha: 0 });
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: () => `top top+=${innerWidth < 768 ? 90 : 104}`,
          end: "bottom bottom",
          scrub: 0.55,
          invalidateOnRefresh: true,
          // Measure after the upstream desktop portfolio pin adds its spacing.
          refreshPriority: -10,
        },
      });
      timeline.eventCallback("onUpdate", () =>
        setActive(Math.min(3, Math.max(0, Math.floor(timeline.time() - 0.2)))),
      );
      panels.forEach((panel, i) => {
        if (i) {
          timeline.set(panel, { autoAlpha: 1 }, i);
          timeline.fromTo(
            panel.querySelector(".process-visual"),
            { clipPath: "inset(100% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              duration: 0.35,
              ease: "power2.inOut",
            },
            i,
          );
          timeline.fromTo(
            panel.querySelector(".process-copy"),
            { y: 60, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.3, ease: "power2.out" },
            i + 0.05,
          );
          timeline.to(
            panels[i - 1].querySelector(".process-copy"),
            { y: -40, autoAlpha: 0, duration: 0.15 },
            i,
          );
          timeline.to(
            panels[i - 1].querySelector(".process-visual > span"),
            { opacity: 0, duration: 0.08 },
            i,
          );
          timeline.fromTo(
            panel.querySelector(".process-visual > span"),
            { opacity: 0 },
            { opacity: 1, duration: 0.15 },
            i + 0.2,
          );
          timeline.set(panels[i - 1], { autoAlpha: 0 }, i + 0.4);
        }
        timeline.fromTo(
          panel.querySelector(".process-visual img"),
          { scale: 1.12 },
          { scale: 1, duration: 1, ease: "none" },
          i,
        );
        timeline.fromTo(
          panel.querySelector(".process-ghost-number"),
          { y: 65 },
          { y: -20, duration: 1, ease: "none" },
          i,
        );
      });
      timeline.fromTo(
        root.querySelector(".process-scroll-fill"),
        { scaleX: 0 },
        { scaleX: 1, duration: 4, ease: "none" },
        0,
      );
      const refresh = requestAnimationFrame(() => {
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      });
      return () => {
        cancelAnimationFrame(refresh);
        root.classList.remove("is-scrubbed");
        setScrubbed(false);
        setActive(0);
      };
    });
    return () => media.revert();
  }, [motion]);
  function goToStep(index: number) {
    const root = track.current;
    if (!root) return;
    if (root.classList.contains("is-scrubbed")) {
      const stage = root.querySelector<HTMLElement>(".process-stage")!;
      const offset = innerWidth < 768 ? 90 : 104;
      const start = root.getBoundingClientRect().top + scrollY - offset;
      window.scrollTo({
        top:
          start +
          ((index + 0.7) / 4) * (root.offsetHeight - stage.offsetHeight),
        behavior: "instant",
      });
    } else
      root
        .querySelectorAll(".process-scene")
        [index]?.scrollIntoView({ behavior: "auto", block: "start" });
  }
  return (
    <section id="process" className="process-cinema">
      <div className="process-heading">
        <span className="eyebrow">04 / OUR PROCESS</span>
        <h2 data-reveal>
          From the first idea.
          <br />
          <em>To the final detail.</em>
        </h2>
        <span className="process-scroll-cue">
          FOUR STEPS, ONE SHARED VISION
          <ArrowDown size={19} />
        </span>
      </div>
      <div ref={track} className="process-track">
        <div className="process-stage">
          <div className="process-scenes">
            {process.map((step, i) => (
              <article
                className="process-scene"
                key={step.number}
                aria-hidden={scrubbed && active !== i ? true : undefined}
                inert={scrubbed && active !== i}
              >
                <div className="process-visual">
                  <img
                    src={`/images/${scenes[i].image}`}
                    alt={scenes[i].alt}
                    loading="lazy"
                    width="1500"
                    height="1000"
                  />
                  <span>{scenes[i].label}</span>
                </div>
                <div className="process-content">
                  <span className="process-ghost-number" aria-hidden="true">
                    {step.number}
                  </span>
                  <div className="process-copy">
                    <span className="process-step-tag">
                      THE PROCESS / {step.number}
                    </span>
                    <h3>
                      {step.title.split(" & ")[0]}
                      <br />
                      <em>& {step.title.split(" & ")[1]}</em>
                    </h3>
                    <p>{step.text}</p>
                    <span className="process-detail">{scenes[i].detail}</span>
                    {i === 3 && (
                      <Link className="text-link" href="/contact">
                        Begin your project
                        <ArrowUpRight size={20} />
                      </Link>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
          <nav className="process-step-nav" aria-label="Design process steps">
            <div className="process-scroll-line">
              <span className="process-scroll-fill" />
            </div>
            {process.map((step, i) => (
              <button
                type="button"
                key={step.number}
                aria-label={`${step.number} ${step.title}`}
                onClick={() => goToStep(i)}
                aria-pressed={scrubbed && active === i}
              >
                <span>{step.number}</span>
                <span>{step.title}</span>
                <ArrowUpRight size={18} />
              </button>
            ))}
          </nav>
        </div>
      </div>
    </section>
  );
}
