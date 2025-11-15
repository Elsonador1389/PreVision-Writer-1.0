import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, Sparkles, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function SubscriptionPage() {
  const { user } = useAuth();
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'annual'>('monthly');

  const isSubscribed = user?.subscription_status === 'active';
  const legacyTier = user?.subscription_tier || 'none';
  
  // Map legacy tiers (basic/premium) to new names (starter/pro)
  const tier = legacyTier === 'basic' ? 'starter' : legacyTier === 'premium' ? 'pro' : 'none';

  function handleSubscribe(plan: 'starter' | 'pro', cycle: 'monthly' | 'annual') {
    // Map to legacy plan names for Lemon Squeezy
    const legacyPlan = plan === 'starter' ? 'basic' : 'premium';
    window.open(`https://lemonsqueezy.com/checkout?plan=${legacyPlan}_${cycle}`, '_blank');
  }

  if (isSubscribed) {
    return (
      <div className="container max-w-4xl py-8 space-y-8">
        <div>
          <h1 className="text-3xl font-semibold">Subscription</h1>
          <p className="text-muted-foreground mt-1">
            Manage your PreVision Writer subscription
          </p>
        </div>

        <Card data-testid="card-active-subscription">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Check className="h-5 w-5 text-green-500" />
              Active Subscription
            </CardTitle>
            <CardDescription>
              You have an active {tier === 'pro' ? 'Pro' : 'Starter'} subscription
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-md">
              <div>
                <p className="font-medium">Current Plan</p>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
              </div>
              <Badge
                data-testid="badge-tier"
                variant={tier === 'pro' ? 'default' : 'secondary'}
                className="text-sm"
              >
                {tier === 'pro' ? 'Pro €12.90/mo' : 'Starter €6.90/mo'}
              </Badge>
            </div>

            {tier === 'starter' && (
              <div className="pt-4">
                <Button
                  data-testid="button-upgrade-pro"
                  onClick={() => handleSubscribe('pro', 'monthly')}
                  className="w-full"
                >
                  <Sparkles className="mr-2 h-4 w-4" />
                  Upgrade to Pro
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen py-12 px-4">
      <div className="container max-w-5xl space-y-8">
        <div className="text-center space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold">Choose Your Plan</h1>
          <p className="text-muted-foreground text-lg">
            Start writing professional screenplays today
          </p>
          
          {/* Billing toggle */}
          <div className="flex items-center justify-center gap-4 mt-6">
            <Button
              variant={billingCycle === 'monthly' ? 'default' : 'outline'}
              onClick={() => setBillingCycle('monthly')}
              size="sm"
            >
              Monthly
            </Button>
            <Button
              variant={billingCycle === 'annual' ? 'default' : 'outline'}
              onClick={() => setBillingCycle('annual')}
              size="sm"
              className="relative"
            >
              Annual
              <Badge className="ml-2 bg-green-500 text-white text-xs">Save 17%</Badge>
            </Button>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          {/* Starter Plan */}
          <Card data-testid="card-plan-starter" className="relative">
            <CardHeader>
              <CardTitle className="text-2xl">Starter</CardTitle>
              <CardDescription>Perfect for getting started</CardDescription>
              <div className="pt-4">
                {billingCycle === 'monthly' ? (
                  <>
                    <span className="text-4xl font-bold">€6.90</span>
                    <span className="text-muted-foreground">/month</span>
                  </>
                ) : (
                  <div className="space-y-1">
                    <div>
                      <span className="text-4xl font-bold">€69</span>
                      <span className="text-muted-foreground">/year</span>
                    </div>
                    <p className="text-sm text-green-600 font-medium">
                      Save €13.80 annually!
                    </p>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-3">
                <li className="flex items-start gap-2">
                  <Check className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                  <span>Industry-standard screenplay formatting</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                  <span>Scene & Character management</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                  <span className="font-semibold">30 AI generations/month</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                  <span>Basic statistics & analytics</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                  <span>PDF export</span>
                </li>
              </ul>

              <Button
                data-testid="button-subscribe-starter"
                onClick={() => handleSubscribe('starter', billingCycle)}
                className="w-full mt-6"
                variant="outline"
              >
                Subscribe to Starter
              </Button>
            </CardContent>
          </Card>

          {/* Pro Plan */}
          <Card data-testid="card-plan-pro" className="relative border-primary shadow-lg">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              <Badge className="bg-primary">Most Popular</Badge>
            </div>
            <CardHeader>
              <CardTitle className="text-2xl flex items-center gap-2">
                Pro
                <Sparkles className="h-5 w-5 text-primary" />
              </CardTitle>
              <CardDescription>For professional screenwriters</CardDescription>
              <div className="pt-4">
                {billingCycle === 'monthly' ? (
                  <>
                    <span className="text-4xl font-bold">€12.90</span>
                    <span className="text-muted-foreground">/month</span>
                  </>
                ) : (
                  <div className="space-y-1">
                    <div>
                      <span className="text-4xl font-bold">€129</span>
                      <span className="text-muted-foreground">/year</span>
                    </div>
                    <p className="text-sm text-green-600 font-medium">
                      Save €25.80 annually!
                    </p>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-3">
                <li className="flex items-start gap-2">
                  <Zap className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                  <span className="font-semibold">Unlimited AI generations</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                  <span>Everything in Starter, plus:</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                  <span>Cloud backup & sync</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                  <span>Collaboration tools</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                  <span><strong>Advanced analytics</strong> & insights</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                  <span>Premium export (PDF + Final Draft .fdx)</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                  <span>Custom templates</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                  <span>Priority support</span>
                </li>
              </ul>

              <Button
                data-testid="button-subscribe-pro"
                onClick={() => handleSubscribe('pro', billingCycle)}
                className="w-full mt-6"
              >
                <Sparkles className="mr-2 h-4 w-4" />
                Subscribe to Pro
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
