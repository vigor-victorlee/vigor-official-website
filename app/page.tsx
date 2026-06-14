import Nav from "@/components/Nav";
import GeminiEffect from "@/components/GeminiEffect";
import Footer from "@/components/Footer";
import { INDUSTRIES } from "@/lib/industries";
import TrustMarquee from "@/components/TrustMarquee";
import Reveal from "@/components/Reveal";
import StatBlock from "@/components/StatBlock";
import PopupCTA from "@/components/PopupCTA";
import InstrumentPanel from "@/components/InstrumentPanel";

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

      {/* WORK — Spine light zone */}
      <section className="work-spine zone-light" id="work">
        <div className="container">
          <Reveal stagger={0.08}>
            <div className="work-header reveal">
              <span className="eyebrow-mono">
                <span className="dot" />
                Proof, not promises
              </span>
              <h2 className="display-l work-headline">
                What operators get<br />in the first month.
              </h2>
              <a className="work-all-link" href="/work">
                All case studies <span aria-hidden="true">→</span>
              </a>
            </div>

            <div className="work-grid">

              {/* Card 1 — Federal agency permitting backlog */}
              <article className="work-card reveal">
                <div className="work-card-tag eyebrow-mono">
                  A FEDERAL AGENCY · DIGITAL GOVERNMENT
                </div>
                <StatBlock
                  value="−63%"
                  label="permitting queue cleared, 8 weeks"
                  accent
                />
                <p className="work-card-outcome">
                  A legacy permit portal replaced with an agent-assisted triage system. Backlog cut by nearly two-thirds before the quarter closed — no additional headcount.
                </p>
              </article>

              {/* Card 2 — Dark pull-quote (regional manufacturer) */}
              <article className="work-card work-card--quote reveal">
                <div className="work-card-quote-mark" aria-hidden="true">&ldquo;</div>
                <blockquote className="work-card-quote-body">
                  The team shipped a working slice in under four weeks. Our quality manager said it was the first time she trusted the numbers coming off the line.
                </blockquote>
                <div className="work-card-quote-meta">
                  <StatBlock value="99.1%" label="line OEE — up from 81%" />
                  <p className="work-card-attr eyebrow-mono">
                    — Head of operations, regional manufacturer
                  </p>
                </div>
              </article>

              {/* Card 3 — Regional bank ESG/CBAM compliance */}
              <article className="work-card reveal">
                <div className="work-card-tag eyebrow-mono">
                  A REGIONAL BANK · ESG &amp; CBAM COMPLIANCE
                </div>
                <StatBlock
                  value="14 days"
                  label="to first auditable Scope 1–3 report"
                  accent
                />
                <p className="work-card-outcome">
                  An APAC trade-finance institution needed CBAM-ready carbon data before an EU deadline. We wired floor sensors to a reporting spine and delivered an auditor-ready export in two weeks.
                </p>
              </article>

            </div>
          </Reveal>
        </div>
      </section>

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
                  <li><Check />VIGOR ESG — CBAM-native compliance, wired to the floor</li>
                  <li><Check />Shared data spine across the portfolio</li>
                  <li><Check />Hybrid endorsed brand — VIGOR endorses, doesn&apos;t lock up</li>
                </ul>
                <a className="arm-link" href="#products">Explore products →</a>
              </article>
            </div>
          </div>
        </section>
      </Reveal>

      {/* CAPABILITIES — Spine light zone */}
      <section className="cap-spine zone-light" id="capabilities">
        <div className="container">
          <Reveal stagger={0.06}>
            <div className="cap-header reveal">
              <span className="eyebrow-mono">
                <span className="dot" />
                Capabilities
              </span>
              <h2 className="display-l cap-headline">From the PLC up to the agent.</h2>
              <p className="cap-lede">
                From the sensor to the regulator. We work where engineering credibility actually matters.
              </p>
            </div>

            <div className="cap-bento">
              {/* Featured — AI & LLM: spans 2 cols */}
              <div className="cap-cell cap-cell--featured reveal">
                <div className="cap-cell-top">
                  <span className="cap-num">/01</span>
                  <span className="cap-cat">Intelligence</span>
                </div>
                <h3 className="cap-title">AI &amp; LLM Systems</h3>
                <p className="cap-blurb">Domain-tuned agents for inspection, scheduling, shop-floor decisions. Not chatbots — operators.</p>
                <ul className="cap-tags">
                  <li>Frontier agents</li>
                  <li>Industrial NLP</li>
                  <li>Operator UX</li>
                </ul>
              </div>

              {/* Industrial IoT */}
              <div className="cap-cell reveal">
                <div className="cap-cell-top">
                  <span className="cap-num">/02</span>
                  <span className="cap-cat">Floor &amp; Data</span>
                </div>
                <h3 className="cap-title">Industrial IoT</h3>
                <p className="cap-blurb">Non-invasive retrofit on legacy machines. CI-grade observability without ripping the floor.</p>
                <ul className="cap-tags">
                  <li>Clamp-on hardware</li>
                  <li>PLC bridging</li>
                  <li>Edge inference</li>
                </ul>
              </div>

              {/* ESG & CBAM — spans 2 rows */}
              <div className="cap-cell cap-cell--tall reveal">
                <div className="cap-cell-top">
                  <span className="cap-num">/03</span>
                  <span className="cap-cat">Compliance</span>
                </div>
                <h3 className="cap-title">ESG &amp; CBAM</h3>
                <p className="cap-blurb">Auditable carbon and ESG reporting wired to the same data spine. Built for APAC exporters.</p>
                <ul className="cap-tags">
                  <li>Scope 1, 2, 3</li>
                  <li>CBAM-ready</li>
                  <li>SIRIM / MIDA</li>
                  <li>Audit trail</li>
                </ul>
              </div>

              {/* Integrations */}
              <div className="cap-cell reveal">
                <div className="cap-cell-top">
                  <span className="cap-num">/04</span>
                  <span className="cap-cat">Floor &amp; Data</span>
                </div>
                <h3 className="cap-title">Integrations</h3>
                <p className="cap-blurb">ERP, MES, PLC, SCADA tied into one queryable plane. We&apos;ve stitched them all.</p>
                <ul className="cap-tags">
                  <li>ERP / MES</li>
                  <li>SCADA</li>
                  <li>REST + OPC-UA</li>
                </ul>
              </div>

              {/* Cloud Infrastructure */}
              <div className="cap-cell reveal">
                <div className="cap-cell-top">
                  <span className="cap-num">/05</span>
                  <span className="cap-cat">Build</span>
                </div>
                <h3 className="cap-title">Cloud Infrastructure</h3>
                <p className="cap-blurb">Private and hybrid clouds engineered for industrial workloads — not generic SaaS.</p>
                <ul className="cap-tags">
                  <li>Private cloud</li>
                  <li>Hybrid IaaS</li>
                  <li>Industrial SLA</li>
                </ul>
              </div>

              {/* Test Automation */}
              <div className="cap-cell reveal">
                <div className="cap-cell-top">
                  <span className="cap-num">/06</span>
                  <span className="cap-cat">Build</span>
                </div>
                <h3 className="cap-title">Test Automation</h3>
                <p className="cap-blurb">Quality systems and inspection pipelines that survive shift changes and floor reality.</p>
                <ul className="cap-tags">
                  <li>Vision inspection</li>
                  <li>MES integration</li>
                  <li>Shift-proof QA</li>
                </ul>
              </div>

              {/* Engineering Advisory */}
              <div className="cap-cell reveal">
                <div className="cap-cell-top">
                  <span className="cap-num">/07</span>
                  <span className="cap-cat">Advisory</span>
                </div>
                <h3 className="cap-title">Engineering Advisory</h3>
                <p className="cap-blurb">Engineer-led, opinionated, short engagements. Recommendations you can ship Monday.</p>
                <ul className="cap-tags">
                  <li>Tech audits</li>
                  <li>Architecture</li>
                  <li>Stack selection</li>
                </ul>
              </div>

              {/* Maintenance & Support */}
              <div className="cap-cell reveal">
                <div className="cap-cell-top">
                  <span className="cap-num">/08</span>
                  <span className="cap-cat">Support</span>
                </div>
                <h3 className="cap-title">Maintenance &amp; Support</h3>
                <p className="cap-blurb">Long-haul SLAs from the team that built it. No handoff to a managed-service vendor.</p>
                <ul className="cap-tags">
                  <li>Long-haul SLA</li>
                  <li>On-call ops</li>
                  <li>Patch &amp; iterate</li>
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* PRODUCTS — Spine dark zone */}
      <section className="prod-spine zone-dark" id="products">
        <div className="container">
          <Reveal stagger={0.08}>
            {/* Section header */}
            <div className="prod-header reveal">
              <span className="eyebrow-mono">
                <span className="dot" />
                Products
              </span>
              <h2 className="display-l prod-headline">
                Two products.<br />One engineering spine.
              </h2>
              <p className="prod-lede">
                The VIGOR mark endorses. Each product earns its own identity. The foundation — type, motion, data backbone, engineering posture — travels across the portfolio.
              </p>
            </div>

            {/* Product layout: copy left, panel right */}
            <div className="prod-layout reveal">

              {/* Left column: both products */}
              <div className="prod-cards">

                {/* Xentr.AI */}
                <article className="prod-item">
                  <div className="prod-item-mark eyebrow-mono">Product 01 · Factory operating system</div>
                  <div className="prod-item-status">
                    <span className="prod-status-dot" aria-hidden="true" />
                    In market
                  </div>
                  <h3 className="prod-item-name">Xentr.AI</h3>
                  <p className="prod-item-tagline">Non-invasive IIoT + agentic AI for the factory floor.</p>
                  <p className="prod-item-desc">
                    A factory operating system that retrofits to legacy machines without ripping the line — turning PLC and SCADA signals into agent-ready insight, OEE intelligence, and predictive maintenance.
                  </p>
                  <div className="prod-item-actions">
                    <a className="btn btn-primary" href="https://xentr.ai" target="_blank" rel="noopener noreferrer">Visit Xentr.AI →</a>
                    <a className="btn btn-ghost" href="/contact">Book a walkthrough</a>
                  </div>
                </article>

                {/* VIGOR ESG */}
                <article className="prod-item prod-item--esg">
                  <div className="prod-item-mark eyebrow-mono">Product 02 · ESG &amp; CBAM compliance</div>
                  <div className="prod-item-status">
                    <span className="prod-status-dot" aria-hidden="true" />
                    Live
                  </div>
                  <h3 className="prod-item-name">VIGOR ESG</h3>
                  <p className="prod-item-tagline">CBAM-native compliance, wired to the floor.</p>
                  <p className="prod-item-desc">
                    A Malaysian-built CBAM and ESG platform with the IIoT spine underneath. Auditable Scope 1, 2, 3 — connected to the same data backbone Xentr.AI runs on. APAC-built where the rest of the category isn&apos;t.
                  </p>
                  <div className="prod-item-actions">
                    <a className="btn btn-ghost" href="/contact">Learn more</a>
                  </div>
                </article>

                {/* CTA row */}
                <div className="prod-cta-row">
                  <a className="btn btn-ghost" href="/products">See the full portfolio →</a>
                  <a className="btn btn-ghost" href="/contact">Contact us</a>
                </div>
              </div>

              {/* Right column: InstrumentPanel */}
              <div className="prod-panel-col">
                <InstrumentPanel />
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* INSIGHTS — Spine light zone */}
      <section className="insights-spine zone-light" id="insights">
        <div className="container">
          <Reveal stagger={0.08}>
            {/* Section header */}
            <div className="insights-header reveal">
              <div className="insights-header-text">
                <span className="eyebrow-mono">
                  <span className="dot" />
                  Insights
                </span>
                <h2 className="display-l insights-headline">
                  Field notes from the floor.
                </h2>
              </div>
              <a className="insights-all-link" href="/insights">
                All insights <span aria-hidden="true">→</span>
              </a>
            </div>

            {/* Cards grid */}
            <div className="insights-grid">

              {/* Card 1 — ESG · CBAM */}
              <a
                className="insight-card reveal"
                href="/insights/cbam-reprices-malaysian-exports-before-2027"
                aria-label="Read: Why CBAM reprices Malaysian exports before 2027"
              >
                <span className="insight-tag">ESG · CBAM</span>
                <h3 className="insight-title">
                  Why CBAM reprices Malaysian exports before 2027 — and what the data plumbing actually requires
                </h3>
                <p className="insight-dek">
                  Wiring Scope 1–3 obligations to operational data isn&apos;t a reporting exercise — it&apos;s an engineering problem. We map the pipe.
                </p>
                <div className="insight-meta">
                  <time className="stat" dateTime="2026-05-12">12 May 2026</time>
                  <span>8 min read</span>
                </div>
              </a>

              {/* Card 2 — Factory AI */}
              <a
                className="insight-card reveal"
                href="/insights/retrofitting-1990s-cnc-30-days-of-signals"
                aria-label="Read: Retrofitting a 1990s CNC"
              >
                <span className="insight-tag">Factory AI</span>
                <h3 className="insight-title">
                  Retrofitting a 1990s CNC: what 30 days of signals taught us about OEE
                </h3>
                <p className="insight-dek">
                  Non-invasive IIoT on a machine with no ethernet port and a manual log sheet. What the data said — and what the operators already knew.
                </p>
                <div className="insight-meta">
                  <time className="stat" dateTime="2026-04-28">28 Apr 2026</time>
                  <span>6 min read</span>
                </div>
              </a>

              {/* Card 3 — Digital Government */}
              <a
                className="insight-card reveal"
                href="/insights/procurement-grade-ai-checklist-government-buyers"
                aria-label="Read: The procurement-grade AI checklist government buyers should demand"
              >
                <span className="insight-tag">Digital Government</span>
                <h3 className="insight-title">
                  The procurement-grade AI checklist government buyers should demand
                </h3>
                <p className="insight-dek">
                  Auditability, accountability, and vendor lock-in — the three dimensions that separate deployable AI from a demo that clears procurement.
                </p>
                <div className="insight-meta">
                  <time className="stat" dateTime="2026-04-09">9 Apr 2026</time>
                  <span>5 min read</span>
                </div>
              </a>

            </div>
          </Reveal>
        </div>
      </section>

      {/* GEMINI EFFECT */}
      <GeminiEffect />

      {/* MANIFESTO — Spine dark */}
      <section className="manifesto-spine zone-dark" id="manifesto">
        <div className="container">
          <Reveal stagger={0.1}>
            <span className="eyebrow-mono reveal">
              <span className="dot" />
              Engineering posture
            </span>
            <p className="manifesto-spine-quote display-l reveal">
              One spine.<br />
              <span style={{ color: "var(--violet-bright)" }}>Zero middlemen.</span>
            </p>
            <p className="manifesto-spine-body reveal">
              We&apos;ve stood on the floors we now instrument. Our engineers shipped code that shipped products before — they know what a wet PLC cabinet looks like at 3am, and what an MES rollback feels like during a tier-1 customer audit. We don&apos;t pitch transformation. We engineer it, hand it over, and stay on call.
            </p>
            <p className="manifesto-spine-attr reveal">— VIGOR engineering principles · 2026</p>
          </Reveal>
        </div>
      </section>

      {/* PILOT CTA — Spine dark */}
      <section className="cta-spine zone-dark" id="contact">
        <div className="container">
          <Reveal stagger={0.09}>
            <div className="cta-spine-panel reveal">
              <div className="cta-spine-copy">
                <span className="eyebrow-mono">
                  <span className="dot" />
                  Pilot programme
                </span>
                <h2 className="cta-spine-headline">Bring a real problem.<br />We&apos;ll architect it live.</h2>
                <p className="cta-spine-body">No deck, no pitch. One engineer, your data, one call. A 4-week paid pilot ships one working slice to production — or we refund the engagement fee.</p>
              </div>
              <div className="cta-spine-actions">
                <a className="btn btn-primary" href="/contact">Run a 4-week pilot</a>
                <a className="btn btn-ghost" href="/contact">Talk to an engineer</a>
              </div>
            </div>
          </Reveal>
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
