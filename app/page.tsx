import Nav from "@/components/Nav";
import GeminiEffect from "@/components/GeminiEffect";
import AppleCarousel from "@/components/AppleCarousel";
import Footer from "@/components/Footer";
import { CAPABILITY_CARDS } from "@/lib/cards";
import { INDUSTRIES } from "@/lib/industries";
import TrustMarquee from "@/components/TrustMarquee";
import Reveal from "@/components/Reveal";
import Projects from "@/components/Projects";
import PopupCTA from "@/components/PopupCTA";

export default function Page() {
  return (
    <>
      <Nav />
      <main id="main">

      {/* HERO — Spine dark zone */}
      <section className="hero-spine zone-dark">
        {/* Background layers */}
        <div className="hero-bg-grid" aria-hidden="true" />
        <div className="hero-bg-glow" aria-hidden="true" />

        <div className="container hero-spine-inner">
          <Reveal stagger={0.09}>
            <span className="eyebrow-mono reveal">
              <span className="dot" />
              OPERATOR-BUILT DEEPTECH · PENANG, MY
            </span>

            <h1 className="display-hero reveal">
              Engineered,<br />
              not <span style={{ color: "var(--violet-bright)" }}>pitched.</span>
            </h1>

            <p className="lede reveal" style={{ color: "var(--on-ink-mut)" }}>
              We retrofit legacy machines, ship factory-floor AI, and wire ESG to the source of truth — for government and enterprise operators who answer to auditors, not investors.
            </p>

            <div className="hero-cta reveal">
              <a className="btn btn-primary" href="/contact">Run a 4-week pilot</a>
              <a className="btn btn-ghost" href="/work">See the work →</a>
            </div>

            <div className="hero-meta reveal">
              <span><b className="stat">30-day</b> retrofit to insight</span>
              <span><b className="stat">9</b> regulated sectors</span>
              <span><b className="stat">Scope 1–3</b> wired to the floor</span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* TRUSTED BY */}
      <div className="trust-spine zone-dark" id="trusted">
        <div className="container-wide trust-spine-inner">
          <span className="eyebrow-mono trust-spine-label">Delivered alongside</span>
          <TrustMarquee />
        </div>
      </div>

      {/* INDUSTRIES — Spine dark section */}
      <section className="ind-spine zone-dark" id="industries">
        <div className="container">
          <div className="ind-header">
            <span className="eyebrow-mono">
              <span className="dot" />
              Industries
            </span>
            <h2 className="display-l ind-headline">
              Six sectors.<br />One engineering practice.
            </h2>
            <p className="ind-lede">
              From hospital floors to factory lines, traffic intersections to F&amp;B counters — we engineer software, hardware, and AI systems where uptime, accuracy, and audit pressure are real.
            </p>
          </div>

          <Reveal stagger={0.08}>
            <div className="ind-grid">
              {INDUSTRIES.map((industry, i) => (
                <a
                  key={industry.slug}
                  href={`/industries/${industry.slug}`}
                  className="ind-card reveal"
                  aria-label={industry.label}
                >
                  <span className="ind-card-index eyebrow-mono">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="ind-card-title">{industry.label}</h3>
                  <p className="ind-card-blurb">{industry.lede.split(". ")[0]}.</p>
                  <span className="ind-card-arrow" aria-hidden="true">→</span>
                </a>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* PROJECTS */}
      <Reveal stagger={0.04}>
        <section className="section projects-section" id="projects">
          <div className="container-wide">
            <div className="section-head reveal">
              <div className="left">
                <div className="eyebrow-violet">Selected projects</div>
                <h2>What we&apos;ve shipped.</h2>
              </div>
              <div className="right">
                <p className="lede">A snapshot of the work — across superapps, AI agents, IoT hardware, firmware, RPA, and cloud transformation. Filter by domain or scroll the wall.</p>
              </div>
            </div>
            <Projects />
          </div>
        </section>
      </Reveal>

      {/* ARMS */}
      <Reveal>
        <section className="section arms">
          <div className="container-wide">
            <div className="section-head reveal">
              <div className="left">
                <div className="eyebrow-violet">What we do</div>
                <h2>Two arms.<br />One operator&apos;s mindset.</h2>
              </div>
              <div className="right">
                <p className="lede">VIGOR is the technology &amp; innovation parent — an advisory practice that builds, and a portfolio of products that ship. Both share one engineering DNA.</p>
              </div>
            </div>

            <div className="arms-grid">
              <article className="arm-card reveal beam-card lift-card">
                <div className="arm-num">Arm 01 / Advisory &amp; Build</div>
                <h3>Engineer-led<br />digital transformation.</h3>
                <p>Short engagements. Opinionated recommendations. We architect, build, and hand over — never indefinite consulting.</p>
                <ul className="arm-bullets">
                  <li><Check />Bespoke AI / LLM systems for industrial workflows</li>
                  <li><Check />Non-invasive IIoT retrofit on legacy machinery</li>
                  <li><Check />ESG / CBAM compliance architecture</li>
                  <li><Check />Grant-aligned R&amp;D scoping (SIRIM / MIDA)</li>
                </ul>
                <a className="arm-link" href="#contact">Explore services →</a>
              </article>

              <article className="arm-card reveal beam-card lift-card">
                <div className="arm-num">Arm 02 / Product portfolio</div>
                <h3>Operator-built<br />products that ship.</h3>
                <p>Each product carries the VIGOR foundation — type, motion, iconography, engineering posture — and earns its own accent identity.</p>
                <ul className="arm-bullets">
                  <li><Check />Xentr.AI — non-invasive factory operating system</li>
                  <li><Check />ESG / CBAM compliance product (in design)</li>
                  <li><Check />Shared data spine across the portfolio</li>
                  <li><Check />Hybrid endorsed brand — VIGOR endorses, doesn&apos;t lock up</li>
                </ul>
                <a className="arm-link" href="#products">Explore products →</a>
              </article>
            </div>
          </div>
        </section>
      </Reveal>

      {/* CAPABILITIES */}
      <Reveal stagger={0.05}>
        <section className="section capabilities" id="capabilities">
          <div className="container-wide">
            <div className="section-head reveal">
              <div className="left">
                <div className="eyebrow-violet">Capabilities</div>
                <h2>Across the full stack of the floor.</h2>
              </div>
              <div className="right">
                <p>From the PLC up to the agent. From the sensor to the regulator. We work where engineering credibility actually matters.</p>
              </div>
            </div>

            <AppleCarousel cards={CAPABILITY_CARDS} idPrefix="capability" />
          </div>
        </section>
      </Reveal>

      {/* PRODUCTS */}
      <Reveal>
        <section className="section products" id="products">
          <div className="container-wide">
            <div className="section-head reveal">
              <div className="left">
                <div className="eyebrow-violet">The portfolio</div>
                <h2>Products that share<br />one engineering spine.</h2>
              </div>
              <div className="right">
                <p>The VIGOR mark endorses. Each product earns its own identity. The foundation — Manrope, motion, iconography, engineering posture — travels.</p>
              </div>
            </div>

            <div className="products-stack">
              <article className="product-card reveal beam-card">
                <div>
                  <div className="product-mark">Product 01 · Factory operating system</div>
                  <h3>Xentr.AI</h3>
                  <div className="tagline">Non-invasive IIoT + agentic AI for the factory floor.</div>
                  <p className="desc">A factory operating system that retrofits to legacy machines without ripping the line — turning PLC and SCADA signals into agent-ready insight, OEE intelligence, and predictive maintenance.</p>
                  <div className="actions">
                    <a className="btn btn-light" href="#contact">Learn more</a>
                    <a className="btn btn-ghost" href="#contact">Book a walkthrough</a>
                  </div>
                </div>
                <div className="visual xentr">
                  <div className="badge-status live"><span className="dot" />In market</div>
                  <svg viewBox="0 0 320 240" style={{ width: "100%", height: "100%", display: "block" }}>
                    <defs>
                      <linearGradient id="xen-line" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="rgba(0,180,255,0.15)" />
                        <stop offset="50%" stopColor="rgba(0,180,255,0.85)" />
                        <stop offset="100%" stopColor="rgba(0,180,255,0.15)" />
                      </linearGradient>
                    </defs>
                    <g stroke="rgba(255,255,255,0.08)" strokeWidth="1">
                      <line x1="40" y1="60" x2="280" y2="60" />
                      <line x1="40" y1="100" x2="280" y2="100" />
                      <line x1="40" y1="140" x2="280" y2="140" />
                      <line x1="40" y1="180" x2="280" y2="180" />
                    </g>
                    <path d="M40 150 L 70 130 L 100 140 L 130 90 L 160 110 L 190 70 L 220 95 L 250 80 L 280 60" fill="none" stroke="url(#xen-line)" strokeWidth="2" />
                    <path d="M40 170 L 70 160 L 100 165 L 130 130 L 160 145 L 190 115 L 220 130 L 250 120 L 280 105" fill="none" stroke="rgba(255,255,255,0.32)" strokeWidth="1" strokeDasharray="3 3" />
                    <g fontFamily="JetBrains Mono, monospace" fontSize="8" fill="rgba(255,255,255,0.42)">
                      <text x="40" y="210">06:00</text>
                      <text x="120" y="210">10:00</text>
                      <text x="200" y="210">14:00</text>
                      <text x="260" y="210">18:00</text>
                    </g>
                    <text x="40" y="40" fontFamily="Manrope, sans-serif" fontSize="11" fontWeight="700" fill="white" letterSpacing="0.04em">OEE · LINE 03</text>
                    <text x="220" y="40" fontFamily="JetBrains Mono, monospace" fontSize="14" fontWeight="700" fill="#7ED4FF">94.2%</text>
                  </svg>
                </div>
              </article>

              <article className="product-card reveal beam-card">
                <div>
                  <div className="product-mark">Product 02 · ESG &amp; CBAM compliance</div>
                  <h3>VIGOR ESG</h3>
                  <div className="tagline">CBAM-native compliance, wired to the floor.</div>
                  <p className="desc">A Malaysian-built CBAM and ESG platform with the IIoT spine underneath. Auditable Scope 1, 2, 3 — connected to the same data backbone Xentr.AI runs on. APAC-built where the rest of the category isn&apos;t.</p>
                  <div className="actions">
                    <a className="btn btn-light" href="#contact">Learn more</a>
                    <a className="btn btn-ghost" href="#contact">Join the design partner program</a>
                  </div>
                </div>
                <div className="visual esg">
                  <div className="badge-status preview"><span className="dot" />In design</div>
                  <svg viewBox="0 0 320 240" style={{ width: "100%", height: "100%", display: "block" }}>
                    <defs>
                      <linearGradient id="esg-bar" x1="0" y1="1" x2="0" y2="0">
                        <stop offset="0%" stopColor="rgba(106,13,221,0.4)" />
                        <stop offset="100%" stopColor="rgba(229,212,251,0.95)" />
                      </linearGradient>
                    </defs>
                    <text x="40" y="40" fontFamily="Manrope, sans-serif" fontSize="11" fontWeight="700" fill="white" letterSpacing="0.04em">CBAM EMBEDDED EMISSIONS</text>
                    <text x="220" y="40" fontFamily="JetBrains Mono, monospace" fontSize="11" fill="rgba(255,255,255,0.55)">tCO₂e/Q</text>
                    <g>
                      <rect x="50" y="120" width="22" height="80" fill="url(#esg-bar)" rx="2" />
                      <rect x="86" y="100" width="22" height="100" fill="url(#esg-bar)" rx="2" />
                      <rect x="122" y="80" width="22" height="120" fill="url(#esg-bar)" rx="2" />
                      <rect x="158" y="90" width="22" height="110" fill="url(#esg-bar)" rx="2" />
                      <rect x="194" y="70" width="22" height="130" fill="url(#esg-bar)" rx="2" />
                      <rect x="230" y="60" width="22" height="140" fill="url(#esg-bar)" rx="2" opacity="0.6" stroke="rgba(229,212,251,0.6)" strokeDasharray="2 2" />
                    </g>
                    <g fontFamily="JetBrains Mono, monospace" fontSize="8" fill="rgba(255,255,255,0.42)">
                      <text x="55" y="216">Q1</text>
                      <text x="91" y="216">Q2</text>
                      <text x="127" y="216">Q3</text>
                      <text x="163" y="216">Q4</text>
                      <text x="199" y="216">Q1</text>
                      <text x="235" y="216">FCST</text>
                    </g>
                  </svg>
                </div>
              </article>
            </div>
          </div>
        </section>
      </Reveal>

      {/* GEMINI EFFECT */}
      <GeminiEffect />

      {/* MANIFESTO */}
      <Reveal>
        <section className="section manifesto" id="manifesto">
          <div className="container-wide">
            <div className="manifesto-inner reveal">
              <div className="manifesto-num">01<span className="dot">.</span></div>
              <div className="manifesto-body">
                <div className="eyebrow-violet">Engineering posture</div>
                <p className="quote">Built by manufacturers, <span className="v">not theorists.</span></p>
                <p className="body">We&apos;ve stood on the floors we now instrument. Our engineers ship code that shipped products before — they know what a wet PLC cabinet looks like at 3am, and what an MES rollback feels like during a tier-1 customer audit. We don&apos;t pitch transformation. We engineer it, hand it over, and stay on call.</p>
                <p className="manifesto-attr">— VIGOR engineering principles · 2026</p>
              </div>
            </div>
          </div>
        </section>
      </Reveal>

      {/* CTA */}
      <section className="cta-section" id="contact">
        <div className="container-wide">
          <div className="cta-panel reveal">
            <div>
              <h2>Thirty minutes.<br />Your data. Our engineer.</h2>
              <p>No deck, no pitch — bring a real problem and we&apos;ll architect the fix on the call. Pilot offer: a 4-week paid engagement, one line, one slice in production.</p>
            </div>
            <div className="actions">
              <a className="btn btn-light" href="/contact">Book a 30-min consultation</a>
              <a className="btn btn-ghost" href="/about">About Vigor</a>
            </div>
          </div>
        </div>
      </section>

      </main>
      {/* FOOTER */}
<Footer />
      <PopupCTA />
    </>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}
