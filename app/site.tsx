"use client";
import {
  Children,
  cloneElement,
  isValidElement,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import {
  ArrowUpRight,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Plus,
  Menu,
  Check,
  X,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { Expertise, Process } from "./design-sections";
import HeroCanvas from "./hero-canvas";
import { projects, services, email } from "./content";
gsap.registerPlugin(ScrollTrigger);
type Page =
  | "home"
  | "projects"
  | "about"
  | "services"
  | "contact"
  | "project"
  | "privacy"
  | "not-found";
const image = (name: string) => "/images/" + name;
function BrandLogo({ className = "" }: { className?: string }) {
  return (
    <span className={`brand-art ${className}`}>
      <img
        src="/images/logo.png"
        alt="Canadian Design Resource Center"
        width="400"
        height="188"
      />
      <img
        className="brand-light-type"
        src="/images/logo.png"
        alt=""
        aria-hidden="true"
        width="400"
        height="188"
      />
    </span>
  );
}
function LogoMark({ className = "" }: { className?: string }) {
  return (
    <span className={`logo-mark ${className}`} aria-hidden="true">
      <img src="/images/logo.png" alt="" width="400" height="188" />
    </span>
  );
}
function motionWords(nodes: ReactNode): ReactNode {
  return Children.map(nodes, (child) => {
    if (typeof child === "string")
      return child.split(/(\s+)/).map((word, i) =>
        /\S/.test(word) ? (
          <span className="word-clip" key={i}>
            <span className="word-inner">{word}</span>
          </span>
        ) : (
          word
        ),
      );
    if (
      isValidElement<{ children?: ReactNode }>(child) &&
      child.props.children
    )
      return cloneElement(child, {}, motionWords(child.props.children));
    return child;
  });
}
function MotionHeading({
  children,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h2 {...props} className={`motion-heading ${props.className ?? ""}`}>
      {motionWords(children)}
    </h2>
  );
}
function MotionTitle({
  children,
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h1 {...props} className={`motion-heading ${props.className ?? ""}`}>
      {motionWords(children)}
    </h1>
  );
}
const Arrow = () => <ArrowUpRight size={20} strokeWidth={1.3} />;
function TextLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <a className="text-link" href={href}>
      {children}
      <Arrow />
    </a>
  );
}

export default function Site({ page, slug }: { page: Page; slug?: string }) {
  const root = useRef<HTMLDivElement>(null),
    cursor = useRef<HTMLDivElement>(null);
  const initialAnchorHandled = useRef(false);
  const [motion, setMotion] = useState(false),
    [menu, setMenu] = useState(false),
    [scrolled, setScrolled] = useState(false),
    [entered, setEntered] = useState(false),
    [loading, setLoading] = useState(page === "home");
  const pathname =
    page === "home"
      ? "/"
      : page === "project" && slug
        ? `/projects/${slug}`
        : page === "not-found"
          ? ""
          : `/${page}`;
  const project = projects.find((p) => p.slug === slug);
  const photoHero = page === "home" || page === "project";
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () =>
      setMotion(
        localStorage.getItem("cdrc-motion") === "on" ||
          (!media.matches && localStorage.getItem("cdrc-motion") !== "off"),
      );
    update();
    const showLoader =
      page === "home" &&
      (localStorage.getItem("cdrc-motion") === "on" ||
        (!media.matches && localStorage.getItem("cdrc-motion") !== "off"));
    setLoading(showLoader);
    // A finite branded introduction; never waits on network requests.
    const entry = window.setTimeout(
      () => {
        setLoading(false);
        setEntered(true);
      },
      showLoader ? 2100 : 0,
    );
    media.addEventListener("change", update);
    return () => {
      window.clearTimeout(entry);
      media.removeEventListener("change", update);
    };
  }, []);
  useEffect(() => {
    const scroll = () => setScrolled(window.scrollY > 70);
    window.addEventListener("scroll", scroll, { passive: true });
    scroll();
    return () => window.removeEventListener("scroll", scroll);
  }, []);
  useEffect(() => {
    setMenu(false);
  }, [pathname]);
  useEffect(() => {
    document.documentElement.classList.toggle("reduce-motion", !motion);
    document.documentElement.classList.toggle("motion-enabled", motion);
    return () => document.documentElement.classList.remove("reduce-motion");
  }, [motion]);
  useEffect(() => {
    if (!motion || menu || !entered) return;
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      anchors: true,
    });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    const responsive = gsap.matchMedia();
    const ctx = gsap.context(() => {
      if (root.current?.querySelector(".hero"))
        gsap.fromTo(
          ".hero-title .line > span",
          { yPercent: 110 },
          { yPercent: 0, duration: 1.6, stagger: 0.18, ease: "power3.out" },
        );
      if (root.current?.querySelector(".hero"))
        gsap.fromTo(
          ".hero-topline,.hero-bottom",
          { opacity: 0 },
          { opacity: 1, duration: 1, delay: 0.4 },
        );
      gsap.utils.toArray<HTMLElement>(".motion-heading").forEach((heading) => {
        gsap.fromTo(
          heading.querySelectorAll(".word-inner"),
          { yPercent: 115, rotate: 4 },
          {
            yPercent: 0,
            rotate: 0,
            duration: 1.15,
            stagger: 0.055,
            ease: "power3.out",
            scrollTrigger: {
              trigger: heading,
              start: "top 90%",
              toggleActions: "play none none reverse",
            },
          },
        );
      });
      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
        const value = Number(el.dataset.count),
          count = { value: 0 };
        el.textContent = el.dataset.pad === "2" ? "00" : "0";
        gsap.to(count, {
          value,
          duration: 2.2,
          ease: "power2.out",
          onUpdate: () => {
            el.textContent = String(Math.round(count.value)).padStart(
              el.dataset.pad === "2" ? 2 : 1,
              "0",
            );
          },
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            toggleActions: "restart none none reverse",
          },
        });
      });
      // Give the studio's italic signature its own ink-like reveal.
      gsap.utils
        .toArray<HTMLElement>("main em, .contact-banner em")
        .forEach((el) => {
          if (el.closest(".process-scene")) return;
          gsap.fromTo(
            el,
            {
              clipPath: "inset(-20% 105% -20% -5%)",
              y: 24,
              skewX: -7,
              opacity: 0.35,
            },
            {
              clipPath: "inset(-20% -5% -20% -5%)",
              y: 0,
              skewX: 0,
              opacity: 1,
              duration: 1.65,
              ease: "power3.out",
              delay: el.closest(".hero") ? 0.45 : 0.12,
              scrollTrigger: {
                trigger: el.closest("h1,h2,h3,p,a") || el,
                start: "top 88%",
                toggleActions: "play none none reverse",
              },
            },
          );
        });
      gsap.utils.toArray<HTMLElement>(".brand-watermark").forEach((el) =>
        gsap.fromTo(
          el,
          { rotate: -25 },
          {
            rotate: 30,
            ease: "none",
            scrollTrigger: {
              trigger: el.parentElement,
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          },
        ),
      );
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) =>
        gsap.fromTo(
          el,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.95,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 92%", once: true },
          },
        ),
      );
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) =>
        gsap.fromTo(
          el,
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: "none",
            scrollTrigger: {
              trigger: el.parentElement,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        ),
      );
      if (root.current?.querySelector(".hero"))
        gsap.to(".hero-visual", {
          yPercent: 17,
          scale: 1.04,
          ease: "none",
          scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      gsap.utils.toArray<HTMLElement>(".manifesto-word").forEach((word, i) =>
        gsap.fromTo(
          word,
          { opacity: 0.22 },
          {
            opacity: 1,
            scrollTrigger: {
              trigger: ".manifesto",
              start: `top ${75 - i * 1.25}%`,
              end: `top ${55 - i * 1.25}%`,
              scrub: true,
            },
          },
        ),
      );
      const rail = root.current?.querySelector<HTMLElement>(".project-rail");
      if (rail)
        responsive.add("(min-width: 1001px)", () => {
          gsap.to(rail, {
            x: () => -(rail.scrollWidth - window.innerWidth + 70),
            ease: "none",
            scrollTrigger: {
              trigger: ".selected-work",
              pin: true,
              refreshPriority: 10,
              start: "top top",
              end: () => "+=" + (rail.scrollWidth - window.innerWidth),
              scrub: 0.7,
              invalidateOnRefresh: true,
            },
          });
        });
      gsap.to(".reading-progress", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
        },
      });
    }, root);
    const refresh = () => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    };
    window.addEventListener("load", refresh);
    document.fonts.ready.then(refresh);
    const anchorFrame = requestAnimationFrame(() => {
      refresh();
      if (initialAnchorHandled.current) return;
      initialAnchorHandled.current = true;
      const target =
        location.hash &&
        document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target) {
        lenis.resize();
        lenis.scrollTo(
          window.scrollY + target.getBoundingClientRect().top - 120,
          { immediate: true },
        );
      }
    });
    const resize = new ResizeObserver(refresh);
    if (root.current) resize.observe(root.current);
    return () => {
      cancelAnimationFrame(anchorFrame);
      resize.disconnect();
      window.removeEventListener("load", refresh);
      responsive.revert();
      ctx.revert();
      root.current
        ?.querySelectorAll<HTMLElement>("[data-count]")
        .forEach((el) => {
          el.textContent = String(el.dataset.count).padStart(
            el.dataset.pad === "2" ? 2 : 1,
            "0",
          );
        });
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [motion, menu, page, slug, entered]);
  useEffect(() => {
    if (!motion || !matchMedia("(pointer:fine)").matches || !cursor.current)
      return;
    const el = cursor.current,
      x = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3" }),
      y = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3" });
    const move = (e: PointerEvent) => {
      x(e.clientX);
      y(e.clientY);
      const link = (e.target as HTMLElement).closest("[data-cursor]");
      el.classList.add("visible");
      el.classList.toggle("is-context", !!link);
      el.classList.toggle(
        "is-link",
        !!(e.target as HTMLElement).closest("a, button"),
      );
      el.textContent = link?.getAttribute("data-cursor") ?? "";
    };
    window.addEventListener("pointermove", move, { passive: true });
    const leave = () => el.classList.remove("visible");
    document.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, [motion]);
  return (
    <div ref={root} className={`site ${motion ? "motion-on" : "motion-off"}`}>
      {loading && (
        <div
          className="brand-loader"
          aria-label="CDRC — Architecture and interior design"
          role="status"
        >
          <div className="loader-inner">
            <LogoMark className="loader-emblem" />
            <span className="loader-name">CDRC</span>
            <span className="loader-caption">
              CANADIAN DESIGN RESOURCE CENTER
            </span>
            <span className="loader-rule" />
          </div>
        </div>
      )}
      <a className="skip-link" href="#main" tabIndex={loading ? -1 : undefined}>
        Skip to content
      </a>
      <div className="reading-progress" />
      <div className="custom-cursor" ref={cursor} aria-hidden="true" />
      <header
        inert={loading && motion}
        className={`site-header ${scrolled ? "is-scrolled" : ""} ${photoHero && !scrolled ? "over-photo" : "solid-header"}`}
      >
        <a href="/" className="brand" aria-label="CDRC home">
          <BrandLogo />
        </a>
        <nav aria-label="Main navigation">
          {[
            ["/projects", "Projects"],
            ["/about", "The studio"],
            ["/services", "Expertise"],
          ].map(([href, label]) => (
            <a
              aria-current={
                pathname === href || pathname.startsWith(`${href}/`)
                  ? "page"
                  : undefined
              }
              href={href}
              key={href}
            >
              {label}
            </a>
          ))}
        </nav>
        <div className="nav-actions">
          <button
            type="button"
            className="header-motion"
            aria-label={motion ? "Turn motion off" : "Turn motion on"}
            aria-pressed={motion}
            onClick={() => {
              setMotion(!motion);
              localStorage.setItem("cdrc-motion", motion ? "off" : "on");
            }}
          >
            <span className="motion-indicator" />
            <span className="motion-label">Motion {motion ? "on" : "off"}</span>
          </button>
          <a href="/contact" className="enquire">
            <span className="enquire-desktop">Start a conversation</span>
            <span className="enquire-mobile">Enquire</span> <Arrow />
          </a>
          <Dialog open={menu} onOpenChange={setMenu}>
            <DialogTrigger asChild>
              <button
                type="button"
                className="menu-toggle"
                aria-label="Open menu"
              >
                <Menu size={23} />
              </button>
            </DialogTrigger>
            <DialogContent className="menu-dialog" showCloseButton={false}>
              <DialogTitle className="sr-only">Navigation</DialogTitle>
              <DialogDescription className="sr-only">
                Explore CDRC’s projects, studio and expertise.
              </DialogDescription>
              <div className="menu-top">
                <BrandLogo className="menu-brand-art" />
                <DialogClose className="round-button" aria-label="Close menu">
                  <X />
                </DialogClose>
              </div>
              <nav aria-label="Expanded navigation">
                {[
                  ["/", "Home"],
                  ["/projects", "Projects"],
                  ["/about", "The studio"],
                  ["/services", "Expertise"],
                  ["/contact", "Let’s talk"],
                ].map(([href, label], i) => (
                  <a href={href} onClick={() => setMenu(false)} key={href}>
                    <span>0{i + 1}</span>
                    {label}
                    <Arrow />
                  </a>
                ))}
              </nav>
              <a className="menu-email" href={`mailto:${email}`}>
                {email}
              </a>
              <p>VANCOUVER · DUBAI · LONDON</p>
            </DialogContent>
          </Dialog>
        </div>
      </header>
      <main id="main" inert={loading && motion}>
        {page === "home" && (
          <>
            <Hero motion={motion} />
            <Intro />
            <SelectedWork />
            <Manifesto />
            <Expertise motion={motion} />
            <Process motion={motion} />
            <GlobalPresence />
            <ContactBand />
          </>
        )}
        {page === "projects" && (
          <>
            <PageHeading
              tag="OUR PORTFOLIO"
              first="Spaces with"
              second="a point of view."
              description="Residential interiors and commercial architecture. Explore our project collections from London, Dubai and beyond."
            />
            <ProjectIndex />
            <ContactBand />
          </>
        )}
        {page === "about" && (
          <>
            <PageHeading
              tag="THE STUDIO / CDRC"
              first="Your thought."
              second="Our creation."
              description="A shared belief in the power of considered design. Canadian Design Resource Center brings together architects, interior designers and skilled collaborators."
            />
            <div className="wide-image">
              <img
                data-parallax
                src={image("slide-about-1.jpg")}
                alt="An architect developing drawings at a drafting table"
              />
            </div>
            <Intro about />
            <Manifesto />
            <section className="values section-pad">
              <span className="eyebrow">WHAT GUIDES US</span>
              <div>
                {[
                  [
                    "Experience",
                    "Knowledge shared across architects, designers, contractors, craftspeople and manufacturers.",
                  ],
                  [
                    "Individuality",
                    "A culture-driven approach that puts your requirements at the centre of every design.",
                  ],
                  [
                    "Lasting care",
                    "Attention to quality during implementation and a commitment to service after handover.",
                  ],
                ].map(([title, text], i) => (
                  <article data-reveal key={title}>
                    <span>0{i + 1}</span>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </article>
                ))}
              </div>
            </section>
            <Process motion={motion} />
            <ContactBand />
          </>
        )}
        {page === "services" && (
          <>
            <PageHeading
              tag="OUR EXPERTISE"
              first="From first idea"
              second="to final detail."
              description="Architecture, interiors and integrated delivery. A connected set of services, shaped around your project."
            />
            <Expertise full motion={motion} />
            <Process motion={motion} />
            <ContactBand />
          </>
        )}
        {page === "contact" && (
          <>
            <PageHeading
              tag="LET’S START A CONVERSATION"
              first="Every space starts"
              second="with an idea."
              description="Tell us what you have in mind. A new home, a business space or a single room — we’d like to hear your vision."
            />
            <ContactForm />
            <Locations />
          </>
        )}
        {page === "project" && project && (
          <ProjectDetail project={project} motion={motion} />
        )}
        {page === "privacy" && (
          <>
            <PageHeading
              tag="YOUR INFORMATION"
              first="A considered approach"
              second="to privacy."
            />
            <section className="privacy section-pad">
              <MotionHeading>Project enquiries</MotionHeading>
              <p>
                When you send an enquiry, we collect the name, email address,
                optional phone number, project interest and message you provide.
                Canadian Design Resource Center uses this information to review
                and respond to your request.
              </p>
              <MotionHeading>Storage and access</MotionHeading>
              <p>
                Enquiries are stored in the website’s hosted database and are
                available to the website owner. Please avoid including sensitive
                personal information in your message.
              </p>
              <MotionHeading>Your choices</MotionHeading>
              <p>
                You can contact <a href={`mailto:${email}`}>{email}</a> to
                request access to, correction of, or deletion of your enquiry.
                Your motion preference is saved only in your browser. This
                website does not include advertising trackers.
              </p>
            </section>
          </>
        )}
        {page === "not-found" && (
          <>
            <PageHeading
              tag="404 / PAGE NOT FOUND"
              first="This space has"
              second="moved on."
              description="The page may have changed, but the studio is still here. Continue through our work, expertise or project enquiry page."
            />
            <section className="not-found-links section-pad">
              {[
                ["/", "Return home", "Begin again from the main studio page."],
                [
                  "/projects",
                  "Explore projects",
                  "View residential and commercial work.",
                ],
                [
                  "/contact",
                  "Start a conversation",
                  "Tell us about your space and what you have in mind.",
                ],
              ].map(([href, label, description], index) => (
                <a href={href} key={href} data-reveal>
                  <span>0{index + 1}</span>
                  <div>
                    <h2>{label}</h2>
                    <p>{description}</p>
                  </div>
                  <Arrow />
                </a>
              ))}
            </section>
          </>
        )}
      </main>
      <footer className="footer" inert={loading && motion}>
        <div className="footer-top">
          <a href="/" className="footer-brand">
            <BrandLogo />
          </a>
          <p>
            Architecture. Interiors.
            <br />A lasting point of view.
          </p>
          <nav aria-label="Footer navigation">
            <a href="/projects">Projects</a>
            <a href="/about">The studio</a>
            <a href="/services">Expertise</a>
            <a href="/contact">Contact</a>
          </nav>
          <div>
            <span className="eyebrow">STAY IN TOUCH</span>
            <a href={`mailto:${email}`}>
              Email the studio <Arrow />
            </a>
            <a
              href="https://www.instagram.com/CanadianDesignResourceCenter/"
              target="_blank"
              rel="noreferrer"
            >
              Instagram <Arrow />
            </a>
            <a href="tel:+16045514254">+1 604 551 4254</a>
          </div>
        </div>
        <div className="footer-wordmark" aria-hidden="true">
          <LogoMark className="footer-emblem" />
          <span>CDRC</span>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} Canadian Design Resource Center
          </span>
          <a href="/privacy">Privacy</a>
          <a
            href="https://nasyrtech.com"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-credit"
          >
            Website design and development by NasyrTech
          </a>
          <button
            type="button"
            onClick={() => {
              setMotion(!motion);
              localStorage.setItem("cdrc-motion", motion ? "off" : "on");
            }}
            aria-pressed={motion}
          >
            Motion {motion ? "on" : "off"}
          </button>
          <a href="#main">Back to top ↑</a>
        </div>
      </footer>
    </div>
  );
}

function Hero({ motion }: { motion: boolean }) {
  const [filmSource, setFilmSource] = useState<string>();
  const film = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    if (motion && !filmSource) {
      setFilmSource(
        matchMedia("(max-width: 767px)").matches
          ? "/videos/cdrc-interior-stock-1080.mp4"
          : "/videos/cdrc-interior-stock-4k.mp4",
      );
    }
  }, [motion, filmSource]);
  useEffect(() => {
    const video = film.current;
    if (!video) return;
    let visible = false;
    const sync = () => {
      if (motion && visible && !document.hidden && filmSource) {
        video.play().catch(() => undefined);
      } else video.pause();
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { threshold: 0.05 },
    );
    observer.observe(video);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      video.pause();
    };
  }, [motion, filmSource]);
  return (
    <section className="hero hero-film">
      <div className="hero-visual">
        <video
          ref={film}
          className="hero-video"
          src={filmSource}
          poster="/images/cdrc-interior-stock-poster.jpg"
          muted
          loop
          playsInline
          preload="none"
          aria-label="Architecture and interior design film ending with the CDRC emblem"
        />
      </div>
      <div className="hero-shade" />
      <div className="hero-topline">
        <span>VANCOUVER · DUBAI · LONDON</span>
      </div>
      <div className="hero-title">
        <p>Considered spaces. Lasting impressions.</p>
        <h1>
          <span className="line">
            <span>Designed for</span>
          </span>
          <span className="line">
            <span>
              <em>the way you live.</em>
            </span>
          </span>
        </h1>
      </div>
      <a
        className="hero-orbit"
        href="/services"
        aria-label="Explore our expertise"
        data-cursor="Explore"
      >
        <Arrow />
        <span>
          EXPLORE
          <br />
          OUR EXPERTISE
        </span>
      </a>
      <div className="hero-bottom">
        <a href="#intro">
          Scroll to explore <ArrowDown size={16} />
        </a>
      </div>
    </section>
  );
}

const presenceRegions = [
  {
    name: "Canada",
    className: "is-canada",
    text: "Rooted in Vancouver, our work pairs local knowledge with a wider international point of view.",
  },
  {
    name: "United Kingdom",
    shortName: "UK",
    className: "is-uk",
    text: "Our London projects balance heritage, proportion and contemporary ways of living.",
  },
  {
    name: "Middle East",
    className: "is-middle-east",
    text: "From Dubai, we shape expressive homes and commercial spaces for the region’s evolving design culture.",
  },
  {
    name: "Asia",
    className: "is-asia",
    text: "Across Asia, we bring a collaborative approach to architecture, interiors and crafted detail.",
  },
];

function GlobalPresence() {
  const [active, setActive] = useState(2);
  const current = presenceRegions[active];
  return (
    <section className="global-presence" aria-labelledby="presence-title">
      <LogoMark className="presence-watermark" />
      <div className="presence-heading">
        <span className="presence-kicker" aria-hidden="true">
          DESIGNED
          <br />
          ACROSS
          <br />
          BORDERS
        </span>
        <h2 id="presence-title" data-reveal>
          Thoughtful design shaped
          <br />
          <em>across global borders.</em>
        </h2>
      </div>
      <div className="presence-rule" />
      <div className="presence-map-card" data-reveal>
        <div className="presence-map-plane">
          <img
            className="presence-map"
            src="/images/world-map-robinson.svg"
            alt=""
            width="2048"
            height="1039"
          />
          <div className="presence-markers" aria-label="Choose a region">
            {presenceRegions.map((region, index) => (
              <button
                type="button"
                key={region.name}
                className={`presence-marker ${region.className}`}
                aria-label={`Show ${region.name}`}
                aria-pressed={active === index}
                aria-controls="presence-detail"
                onClick={() => setActive(index)}
              >
                <span aria-hidden="true">
                  {active === index ? "×" : ""}
                </span>
                <b>{region.shortName ?? region.name}</b>
              </button>
            ))}
          </div>
        </div>
        <article
          id="presence-detail"
          className="presence-detail"
          aria-live="polite"
        >
          <span>0{active + 1} / GLOBAL REACH</span>
          <h3>{current.name}</h3>
          <p>{current.text}</p>
        </article>
      </div>
      <p className="presence-instruction">
        Select a location to explore our international perspective.
      </p>
    </section>
  );
}
function Intro({ about = false }: { about?: boolean }) {
  return (
    <section id="intro" className="intro">
      <LogoMark className="brand-watermark" />
      <span className="eyebrow" data-reveal>
        01 / THE STUDIO
      </span>
      <MotionHeading data-reveal>
        Your vision.
        <br />
        <em>Our perspective.</em>
      </MotionHeading>
      <div className="intro-copy" data-reveal>
        <p>
          Canadian Design Resource Center brings architecture, interiors and
          craftsmanship together. From a single room to a complete project, we
          listen carefully and turn your ideas into spaces that feel distinctly
          yours.
        </p>
        {about && (
          <p>
            Our teams collaborate across North America, Europe and the Middle
            East. We combine human needs, environmental stewardship, science and
            art, sharing knowledge across disciplines to meet the challenges of
            the built environment.
          </p>
        )}
        <TextLink href={about ? "/contact" : "/about"}>
          {about ? "Meet your next design partner" : "Discover our studio"}
        </TextLink>
      </div>
      <div className="intro-foot">
        <span>
          ROOTED IN CANADA.
          <br />
          CONNECTED ACROSS CONTINENTS.
        </span>
        <div>
          <b data-count="15">15</b>
          <span>
            Years of experience
            <br />
            in design & construction
          </span>
        </div>
      </div>
    </section>
  );
}
function SelectedWork() {
  return (
    <section className="selected-work">
      <div className="section-head">
        <span className="eyebrow">02 / SELECTED WORK</span>
        <MotionHeading>
          Places. <em>With presence.</em>
        </MotionHeading>
        <TextLink href="/projects">All projects</TextLink>
      </div>
      <div className="project-rail">
        {projects.slice(0, 3).map((p, i) => (
          <a
            className="project-card"
            data-cursor="Explore"
            href={`/projects/${p.slug}`}
            key={p.slug}
          >
            <div className="project-image">
              <img
                src={image(p.image)}
                alt={`${p.title} in ${p.place}`}
                loading="lazy"
              />
              <span className="card-index" data-count={i + 1} data-pad="2">
                0{i + 1}
              </span>
              <span className="card-arrow">
                <Arrow />
              </span>
            </div>
            <div className="project-caption">
              <h3>{p.title}</h3>
              <span>{p.place}</span>
            </div>
          </a>
        ))}
      </div>
      <div className="rail-hint">
        <span>RESIDENTIAL / COMMERCIAL / ARCHITECTURE</span>
        <span>
          SCROLL TO DISCOVER <ArrowRight size={16} />
        </span>
      </div>
    </section>
  );
}
function Manifesto() {
  return (
    <section className="manifesto">
      <span className="eyebrow">THE ART OF BELONGING</span>
      <MotionHeading>
        {"We shape spaces around people. Their stories. Their rituals."
          .split(" ")
          .map((word, i) => (
            <span className="manifesto-word" key={i}>
              {word}{" "}
            </span>
          ))}
        <em>
          {" Their way of living.".split(" ").map((word, i) => (
            <span className="manifesto-word" key={i}>
              {word}{" "}
            </span>
          ))}
        </em>
      </MotionHeading>
      <div className="manifesto-bottom">
        <p>
          Practicality and aesthetics, in equal measure.
          <br />
          Design that begins with you.
        </p>
        <span>CDRC / OUR PHILOSOPHY</span>
      </div>
    </section>
  );
}
function ContactBand() {
  return (
    <section className="contact-band">
      <span className="eyebrow" data-reveal>
        YOUR NEXT CHAPTER
      </span>
      <a
        href="/contact"
        data-cursor="Let’s talk"
        className="contact-title"
        data-reveal
      >
        Let’s create
        <br />
        <em>something lasting.</em>
        <span className="contact-circle">
          <Arrow />
        </span>
      </a>
      <div className="contact-band-bottom">
        <p>A home. A workspace. A new perspective.</p>
        <a href={`mailto:${email}`}>{email}</a>
      </div>
    </section>
  );
}
function PageHeading({
  tag,
  first,
  second,
  description,
}: {
  tag: string;
  first: string;
  second: string;
  description?: string;
}) {
  return (
    <section className="page-heading">
      <span className="eyebrow">{tag}</span>
      <MotionTitle>
        {first}
        <br />
        <em>{second}</em>
      </MotionTitle>
      {description && <p data-reveal>{description}</p>}
    </section>
  );
}
function ProjectIndex() {
  const [filter, setFilter] = useState("All");
  const filters = ["All", "Residential", "Commercial"] as const;
  return (
    <section className="project-index section-pad">
      <div className="project-filters" aria-label="Filter projects">
        {filters.map((f) => (
          <button
            type="button"
            key={f}
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
          >
            {f}
            <sup>
              {String(
                f === "All"
                  ? projects.length
                  : projects.filter((project) => project.category === f).length,
              ).padStart(2, "0")}
            </sup>
          </button>
        ))}
      </div>
      <div className="project-grid">
        {projects
          .filter((p) => filter === "All" || p.category === filter)
          .map((p, i) => (
            <a
              href={`/projects/${p.slug}`}
              className="project-card"
              data-cursor="Explore"
              data-reveal
              key={p.slug}
            >
              <div className="project-image">
                <img
                  src={image(p.image)}
                  alt={`${p.title}, ${p.place}`}
                  loading="lazy"
                />
                <span className="card-arrow">
                  <Arrow />
                </span>
              </div>
              <div className="project-caption">
                <MotionHeading>{p.title}</MotionHeading>
                <span>{p.place}</span>
              </div>
              <p className="project-category">
                {p.category} / 0{i + 1}
              </p>
            </a>
          ))}
      </div>
    </section>
  );
}
function ProjectDetail({
  project,
  motion,
}: {
  project: (typeof projects)[number];
  motion: boolean;
}) {
  const [selected, setSelected] = useState<number | null>(null);
  const galleryTrigger = useRef<HTMLButtonElement | null>(null);
  const count = project.gallery.length;
  const next =
    projects[
      (projects.findIndex((p) => p.slug === project.slug) + 1) % projects.length
    ];
  return (
    <>
      <section className="hero detail-hero">
        <div className="hero-visual">
          <img
            className="hero-image"
            src={image(project.image)}
            alt={`${project.title}, ${project.place}`}
            fetchPriority="high"
          />
          <HeroCanvas enabled={motion} src={image(project.image)} />
        </div>
        <div className="hero-shade" />
        <div className="hero-title">
          <p>
            {project.place} / {project.category}
          </p>
          <h1>
            <span className="line">
              <span>{project.title}</span>
            </span>
            <span className="line">
              <span>
                <em>{project.place.split(",")[0]}</em>
              </span>
            </span>
          </h1>
        </div>
        <div className="hero-bottom">
          <a href="/projects">
            <ArrowLeft size={16} /> All projects
          </a>
          <a href="#project-gallery">
            Explore the collection <ArrowDown size={16} />
          </a>
        </div>
      </section>
      <section className="project-intro section-pad">
        <span className="eyebrow">A CDRC PROJECT</span>
        <MotionHeading data-reveal>
          A closer look.
          <br />
          <em>A different perspective.</em>
        </MotionHeading>
        <p>{project.description}</p>
      </section>
      <section id="project-gallery" className="detail-gallery section-pad">
        {project.gallery.map((photo, i) => (
          <button
            type="button"
            className="gallery-image"
            data-cursor="View"
            data-reveal
            key={photo}
            onClick={(e) => {
              galleryTrigger.current = e.currentTarget;
              setSelected(i);
            }}
            aria-label={`Enlarge project photograph ${i + 1}`}
          >
            <img
              loading="lazy"
              src={image(photo)}
              alt={`${project.label} — view ${i + 1}`}
            />
            <span>
              {String(i + 1).padStart(2, "0")}
              <Plus size={19} />
            </span>
          </button>
        ))}
      </section>
      <Dialog
        open={selected !== null}
        onOpenChange={(open) => !open && setSelected(null)}
      >
        <DialogContent
          className="lightbox"
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            galleryTrigger.current?.focus();
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight")
              setSelected((n) => (n === null ? 0 : (n + 1) % count));
            if (e.key === "ArrowLeft")
              setSelected((n) => (n === null ? 0 : (n + count - 1) % count));
          }}
        >
          <DialogTitle className="sr-only">{project.title} gallery</DialogTitle>
          <DialogDescription className="sr-only">
            Project photographs. Use the previous and next buttons, or the left
            and right arrow keys.
          </DialogDescription>
          {selected !== null && (
            <>
              <img
                src={image(project.gallery[selected])}
                alt={`${project.label}, photograph ${selected + 1}`}
              />
              <div className="lightbox-controls">
                <button
                  type="button"
                  className="round-button"
                  aria-label="Previous photograph"
                  onClick={() => setSelected((selected + count - 1) % count)}
                >
                  <ArrowLeft />
                </button>
                <span>
                  {selected + 1} / {count}
                </span>
                <button
                  type="button"
                  className="round-button"
                  aria-label="Next photograph"
                  onClick={() => setSelected((selected + 1) % count)}
                >
                  <ArrowRight />
                </button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
      <section className="next-project">
        <span className="eyebrow">NEXT PROJECT</span>
        <a href={`/projects/${next.slug}`} data-cursor="Explore">
          <MotionHeading>
            {next.title}
            <br />
            <em>{next.place}</em>
          </MotionHeading>
          <Arrow />
        </a>
      </section>
      <ContactBand />
    </>
  );
}
function ContactForm() {
  const staticContactPreview =
    process.env.NEXT_PUBLIC_STATIC_CONTACT_FORM === "true";
  const [status, setStatus] = useState<
    "idle" | "sending" | "success" | "error"
  >("idle");
  const [error, setError] = useState("");
  const requestId = useRef(""),
    lastPayload = useRef("");
  return (
    <section className="contact-layout section-pad">
      <aside>
        <span className="eyebrow">TELL US YOUR VISION</span>
        <MotionHeading>
          A conversation.
          <br />
          <em>A beginning.</em>
        </MotionHeading>
        <p>
          Share a little about your project, its location and what you hope to
          achieve.
        </p>
        <a className="contact-email" href={`mailto:${email}`}>
          {email}
          <Arrow />
        </a>
      </aside>
      <form
        aria-busy={status === "sending"}
        onChange={() => {
          if (status === "success" || status === "error") {
            setStatus("idle");
            setError("");
          }
        }}
        onSubmit={async (e) => {
          e.preventDefault();
          if (status === "sending") return;
          setStatus("sending");
          const form = e.currentTarget;
          const data = Object.fromEntries(new FormData(form));
          const payload = JSON.stringify(data);
          if (!requestId.current || lastPayload.current !== payload) {
            requestId.current = crypto.randomUUID();
            lastPayload.current = payload;
          }
          if (staticContactPreview) {
            setStatus("success");
            requestId.current = "";
            form.reset();
            return;
          }
          try {
            const response = await fetch("/api/contact", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ ...data, id: requestId.current }),
            });
            const result = (await response.json()) as { error?: string };
            if (!response.ok) throw Error(result.error || "Please try again.");
            setStatus("success");
            requestId.current = "";
            form.reset();
          } catch (e) {
            setStatus("error");
            setError(e instanceof Error ? e.message : "Please try again.");
          }
        }}
      >
        <div className="form-grid">
          <label>
            Your name *
            <input
              name="name"
              autoComplete="name"
              required
              minLength={2}
              maxLength={100}
              placeholder="Full name"
            />
          </label>
          <label>
            Email address *
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              placeholder="you@example.com"
            />
          </label>
          <label>
            Phone <span>(optional)</span>
            <input
              name="phone"
              type="tel"
              autoComplete="tel"
              maxLength={35}
              placeholder="Include country code"
            />
          </label>
          <label>
            Project interest
            <select name="service" defaultValue="Interior design">
              {services.map((s) => (
                <option key={s.title}>{s.title}</option>
              ))}
              <option>Something else</option>
            </select>
          </label>
          <label className="full-width">
            Your project *
            <textarea
              name="message"
              required
              minLength={10}
              maxLength={5000}
              rows={4}
              placeholder="Location, scope, ideas — tell us what you have in mind."
            />
          </label>
          <label className="honey" aria-hidden="true">
            Website
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>
        <p className="form-note">
          {staticContactPreview
            ? "Enquiries will be connected before the final launch. "
            : "By sending, you agree that CDRC may use these details to respond to your enquiry. "}
          <a href="/privacy">Read our privacy information.</a>
        </p>
        <button
          type="submit"
          className="submit-button"
          disabled={status === "sending"}
        >
          {status === "sending" ? "Sending…" : "Send your enquiry"}
          <Arrow />
        </button>
        <div aria-live="polite" className={`form-status ${status}`}>
          {status === "success" && (
            <>
              <Check size={22} />
              <p>
                {staticContactPreview
                  ? "Thank you for sharing your interest. The enquiry channel will be connected before launch."
                  : "Your enquiry has been saved. Thank you for sharing your project with us."}
              </p>
            </>
          )}
          {status === "error" && (
            <p>
              {error} Your details are still here. You can also{" "}
              <a href={`mailto:${email}`}>email the studio</a>.
            </p>
          )}
        </div>
      </form>
    </section>
  );
}
function Locations() {
  return (
    <section className="locations section-pad">
      <span className="eyebrow">THREE CITIES. ONE SHARED VISION.</span>
      <div>
        {[
          ["Vancouver", "Canada", "+1 604 551 4254", "+16045514254"],
          [
            "Dubai",
            "United Arab Emirates",
            "+971 50 624 4923",
            "+971506244923",
          ],
          ["London", "United Kingdom", "+44 775 813 2338", "+447758132338"],
        ].map(([city, country, phone, href], i) => (
          <article key={city} data-reveal>
            <span>
              0{i + 1} / {country}
            </span>
            <MotionHeading>{city}</MotionHeading>
            <a href={`tel:${href}`}>
              {phone}
              <Arrow />
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
