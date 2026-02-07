import { useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "@/hooks/use-toast";

const PricingSection = () => {
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">("monthly");
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);

  const plans = [
    {
      name: "Starter",
      monthlyPrice: "₹4,999",
      yearlyPrice: "₹3,999",
      description: "Perfect for small businesses just getting started.",
      features: [
        "Up to 500 invoices/month",
        "Basic fraud detection",
        "Email support",
        "GST compliance reports",
        "Single user access",
      ],
      highlighted: false,
      cta: "Get Started",
    },
    {
      name: "Professional",
      monthlyPrice: "₹14,999",
      yearlyPrice: "₹11,999",
      description: "For growing teams that need powerful automation.",
      features: [
        "Up to 5,000 invoices/month",
        "Advanced AI fraud detection",
        "Priority support & onboarding",
        "Multi-currency support",
        "Up to 10 users",
        "Custom compliance reports",
        "API access",
      ],
      highlighted: true,
      cta: "Start Free Trial",
    },
    {
      name: "Enterprise",
      monthlyPrice: "Custom",
      yearlyPrice: "Custom",
      description: "Tailored solutions for large-scale operations.",
      features: [
        "Unlimited invoices",
        "Dedicated AI model training",
        "24/7 premium support",
        "On-premise deployment option",
        "Unlimited users",
        "Custom integrations",
        "SLA guarantee",
      ],
      highlighted: false,
      cta: "Contact Sales",
    },
  ];

  const handleSubscribe = (planName: string) => {
    setSelectedPlan(planName);
    toast({
      title: "Plan Selected",
      description: `You have selected the ${planName} plan (${billingCycle}). Redirecting to payment...`,
    });
    // Simulate redirect delay
    setTimeout(() => setSelectedPlan(null), 2000);
  };

  return (
    <section id="pricing" className="relative py-24 sm:py-32 bg-background transition-colors duration-300">
      <div className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-block rounded-full bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary mb-4">
            Pricing
          </span>
          <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Plans that scale with your business
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Simple, transparent pricing. No hidden fees.
          </p>

          {/* Billing Cycle Toggle */}
          <div className="mt-8 flex justify-center items-center gap-4">
            <span className={`text-sm font-medium transition-colors ${billingCycle === 'monthly' ? 'text-foreground' : 'text-muted-foreground'}`}>Monthly</span>
            <button
              onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'yearly' : 'monthly')}
              className="relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 bg-primary/20"
            >
              <span className="sr-only">Use setting</span>
              <span
                aria-hidden="true"
                className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-primary shadow ring-0 transition duration-200 ease-in-out ${billingCycle === 'yearly' ? 'translate-x-5' : 'translate-x-0'
                  }`}
              />
            </button>
            <span className={`text-sm font-medium transition-colors ${billingCycle === 'yearly' ? 'text-foreground' : 'text-muted-foreground'}`}>
              Yearly <span className="text-emerald-500 font-bold ml-1.5 text-xs bg-emerald-500/10 px-2 py-0.5 rounded-full">-20%</span>
            </span>
          </div>
        </div>

        <div className="mx-auto mt-16 grid max-w-6xl gap-8 lg:grid-cols-3">
          {plans.map((plan, index) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={`relative flex flex-col rounded-2xl border p-8 transition-all duration-300 hover:-translate-y-2 ${plan.highlighted
                  ? "border-primary bg-gradient-to-b from-primary/5 via-card to-card shadow-xl shadow-primary/10 ring-1 ring-primary/20"
                  : "border-border/60 bg-card shadow-sm hover:border-primary/30 hover:shadow-lg"
                } ${selectedPlan === plan.name ? 'ring-2 ring-primary scale-[1.02]' : ''}`}
            >
              {plan.highlighted && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-primary to-blue-600 px-4 py-1 text-xs font-bold text-white shadow-lg shadow-blue-500/30 tracking-wide uppercase">
                  Most Popular
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-xl font-bold text-foreground">{plan.name}</h3>
                <p className="mt-2 text-sm text-muted-foreground min-h-[40px]">{plan.description}</p>
                <div className="mt-6 flex items-baseline gap-1">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={billingCycle}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="text-4xl font-extrabold text-foreground"
                    >
                      {billingCycle === 'monthly' ? plan.monthlyPrice : plan.yearlyPrice}
                    </motion.span>
                  </AnimatePresence>
                  {plan.monthlyPrice !== "Custom" && (
                    <span className="text-sm font-medium text-muted-foreground">/{billingCycle === 'monthly' ? 'mo' : 'yr'}</span>
                  )}
                </div>
              </div>

              <div className="flex-1 mb-8">
                <div className="h-px w-full bg-border/50 mb-6" />
                <ul className="space-y-4">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-sm text-muted-foreground group">
                      <div className="mt-0.5 rounded-full bg-primary/10 p-1 group-hover:bg-primary/20 transition-colors">
                        <Check className="h-3.5 w-3.5 shrink-0 text-primary" />
                      </div>
                      <span className="group-hover:text-foreground transition-colors">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Button
                className={`w-full h-12 text-base font-semibold shadow-md transition-all ${plan.highlighted ? 'bg-primary hover:bg-primary/90 shadow-primary/20 hover:shadow-primary/30' : ''}`}
                variant={plan.highlighted ? "default" : "outline"}
                size="lg"
                onClick={() => handleSubscribe(plan.name)}
              >
                {selectedPlan === plan.name ? (
                  <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex items-center gap-2">
                    <Check className="h-4 w-4" /> Selected
                  </motion.div>
                ) : (
                  plan.cta
                )}
              </Button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
