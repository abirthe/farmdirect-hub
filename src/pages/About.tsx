import { Link } from "react-router-dom";
import { Leaf, Target, Users, Globe, ArrowRight, CheckCircle2, Sprout, Map, TrendingUp, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

// The order a trade actually moves through in the software.
const tradeSteps = [
  { title: "Farmer lists a harvest", text: "A verified farmer maps the field, records the crop and posts a listing with a floor price per ton." },
  { title: "Buyer places an order", text: "The buyer orders a quantity and pays by bKash. The payment is held in escrow, not sent to the farmer." },
  { title: "Admin verifies payment", text: "An administrator checks the bKash transaction ID before the order moves on to delivery." },
  { title: "Delivery is confirmed", text: "The buyer confirms delivery and the escrow is released. If something is wrong, either side opens a dispute." },
];

const values = [
  { icon: Target, title: "Radical transparency", text: "Every price, every fee, every data source is fully visible to all parties." },
  { icon: Users, title: "Farmer-first design", text: "Screens are built to work on low-bandwidth phones." },
  { icon: Globe, title: "Local impact", text: "We measure success by how much more money reaches the farmer—not platform revenue." },
  { icon: ShieldCheck, title: "Trust through technology", text: "Satellite data, escrow, and quality certs eliminate the need to trust a middleman." },
];

const About = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="relative overflow-hidden bg-hero-overlay text-white">
        <div className="field-grid absolute inset-0 opacity-10" />
        <div className="scan-line pointer-events-none absolute inset-y-0 left-0 w-1/2 motion-safe:animate-sweep" />
        <div className="container relative z-10 py-24 md:py-32">
          <div className="max-w-3xl space-y-6">
            <span className="eyebrow border-white/20 bg-white/10 text-white backdrop-blur-sm">
              Our mission
            </span>
            <h1 className="text-gradient-primary text-5xl md:text-6xl font-black text-white leading-tight">
              We exist to end middleman exploitation in agriculture.
            </h1>
            <p className="text-white/80 text-lg leading-8 max-w-2xl">
              AgroDirect connects farmers directly to buyers, with field mapping, yield forecasts and escrow-protected trade.
            </p>
            <div className="flex gap-3">
              <Button asChild variant="hero" size="lg" className="hover-lift rounded-full gap-2">
                <Link to="/signup">Join the platform <ArrowRight className="h-4 w-4" /></Link>
              </Button>
              <Button asChild variant="soil" size="lg" className="hover-lift rounded-full border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white backdrop-blur-sm">
                <Link to="/marketplace">View marketplace</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* How a trade works */}
      <div className="border-y border-border/60 bg-card/50">
        <ol className="container grid gap-6 py-10 md:grid-cols-4" aria-label="How a trade works">
          {tradeSteps.map((step, i) => (
            <li key={step.title} className="space-y-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-black text-primary-foreground" aria-hidden="true">{i + 1}</span>
              <p className="font-bold">{step.title}</p>
              <p className="text-sm leading-6 text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>

      {/* Mission */}
      <section className="section-shell">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div className="space-y-6">
            <span className="eyebrow">The problem we solve</span>
            <h2 className="text-gradient-primary text-4xl font-black leading-tight">Middlemen take a large share of what food is worth.</h2>
            <p className="text-muted-foreground leading-7">
              Between the field and the buyer sit aggregators, transporters and wholesalers. Each takes a cut, and the farmer often sells without knowing what the crop is worth.
            </p>
            <p className="text-muted-foreground leading-7">
              AgroDirect eliminates this by giving farmers satellite-grade yield intelligence, fair price discovery, and a direct marketplace where buyers compete for supply before it's even harvested.
            </p>
            <div className="space-y-3">
              {["GIS field mapping removes land dispute risk", "NDVI monitoring catches crop stress before loss", "Fair price calculation removes negotiation power from middlemen", "Escrow protects both buyer and farmer at delivery"].map(p => (
                <div key={p} className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <p className="text-sm leading-6">{p}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { icon: Map, label: "Map", text: "Boundary capture in minutes, not weeks." },
              { icon: Sprout, label: "Forecast", text: "ML-driven yield predictions per field." },
              { icon: TrendingUp, label: "Price", text: "Farmers set a floor price; buyers see it up front." },
              { icon: ShieldCheck, label: "Trade", text: "Payment held in escrow until delivery is confirmed." },
            ].map(({ icon: Icon, label, text }) => (
              <div key={label} className="glass-panel hover-lift p-6 space-y-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <p className="font-bold">{label}</p>
                <p className="text-sm text-muted-foreground leading-5">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="section-shell pt-0">
        <div className="mb-10 space-y-4 max-w-2xl">
          <span className="eyebrow">Our values</span>
          <h2 className="text-gradient-primary text-4xl font-black">What we believe in</h2>
        </div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {values.map(({ icon: Icon, title, text }) => (
            <Card key={title} className="glass-panel hover-lift hover:-translate-y-1 transition-transform duration-300">
              <CardContent className="p-6 space-y-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="space-y-2">
                  <p className="font-black text-lg">{title}</p>
                  <p className="text-sm text-muted-foreground leading-6">{text}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="section-shell pt-0">
        <Card className="glass-panel hover-lift glass-panel overflow-hidden">
          <div className="field-grid absolute inset-0 opacity-10" />
          <CardContent className="relative z-10 p-10 md:p-16 text-center space-y-6">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-primary-foreground mx-auto motion-safe:animate-float">
              <Leaf className="h-8 w-8" />
            </div>
            <h2 className="text-gradient-primary text-4xl font-black max-w-xl mx-auto">Ready to trade without the middleman?</h2>
            <p className="text-muted-foreground max-w-md mx-auto leading-7">Farmers list for free. Buyers pay into escrow and release it when the produce arrives.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button asChild size="xl" className="hover-lift rounded-full gap-2">
                <Link to="/signup">Get started free <ArrowRight className="h-4 w-4" /></Link>
              </Button>
              <Button asChild variant="outline" size="xl" className="hover-lift rounded-full">
                <Link to="/marketplace">Browse listings</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
};

export default About;
