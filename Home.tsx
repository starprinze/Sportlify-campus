import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { Trophy, Users, Zap, Grid3x3 } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { user, isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-premium text-foreground">
      {/* Navigation */}
      <nav className="border-b border-border bg-background/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container flex items-center justify-between py-6">
          <div className="flex items-center gap-3">
            <Trophy className="w-8 h-8 text-accent" />
            <h1 className="text-2xl font-serif font-bold text-gradient">Sportify Campus</h1>
          </div>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <span className="text-sm text-muted-foreground">Welcome, {user?.name}</span>
                <Link href="/dashboard" className="text-accent hover:text-primary transition-colors">
                  Dashboard
                </Link>
              </>
            ) : (
              <a href={getLoginUrl()} className="btn-primary">
                Sign In
              </a>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container py-20 md:py-32 space-y-12">
        <div className="max-w-3xl">
          <div className="art-deco-border mb-8">
            <p className="text-accent text-sm font-semibold tracking-widest uppercase">Tournament Management</p>
          </div>
          <h1 className="text-5xl md:text-7xl font-serif font-black mb-6 leading-tight">
            Elevate Your Sports
            <span className="text-gradient"> Competitions</span>
          </h1>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl leading-relaxed">
            Manage inter-departmental tournaments with elegance and precision. Automatic fixture generation, live scoring, real-time leaderboards, and stunning galleries—all in one sophisticated platform.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <a href={getLoginUrl()} className="btn-primary inline-block">
              Get Started
            </a>
            <button className="btn-outline inline-block">
              Learn More
            </button>
          </div>
        </div>

        {/* Decorative divider */}
        <div className="art-deco-divider mt-16"></div>
      </section>

      {/* Features Section */}
      <section className="container py-20 space-y-12">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-serif font-bold mb-4">Premium Features</h2>
          <div className="h-1 w-24 bg-gradient-accent mx-auto"></div>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Feature 1 */}
          <div className="art-deco-frame group hover:shadow-premium transition-all">
            <div className="flex items-start gap-4">
              <Zap className="w-8 h-8 text-accent flex-shrink-0 mt-1" />
              <div>
                <h3 className="text-xl font-serif font-bold mb-2">Instant Fixture Generation</h3>
                <p className="text-muted-foreground">Automatically generate tournament brackets for single elimination, double elimination, round robin, and league formats.</p>
              </div>
            </div>
          </div>

          {/* Feature 2 */}
          <div className="art-deco-frame group hover:shadow-premium transition-all">
            <div className="flex items-start gap-4">
              <Trophy className="w-8 h-8 text-accent flex-shrink-0 mt-1" />
              <div>
                <h3 className="text-xl font-serif font-bold mb-2">Live Scoring</h3>
                <p className="text-muted-foreground">Update match scores in real-time with instant propagation to public leaderboards and spectator views.</p>
              </div>
            </div>
          </div>

          {/* Feature 3 */}
          <div className="art-deco-frame group hover:shadow-premium transition-all">
            <div className="flex items-start gap-4">
              <Users className="w-8 h-8 text-accent flex-shrink-0 mt-1" />
              <div>
                <h3 className="text-xl font-serif font-bold mb-2">Team Management</h3>
                <p className="text-muted-foreground">Seamless team registration with department tracking, captain information, and player counts.</p>
              </div>
            </div>
          </div>

          {/* Feature 4 */}
          <div className="art-deco-frame group hover:shadow-premium transition-all">
            <div className="flex items-start gap-4">
              <Grid3x3 className="w-8 h-8 text-accent flex-shrink-0 mt-1" />
              <div>
                <h3 className="text-xl font-serif font-bold mb-2">Event Galleries</h3>
                <p className="text-muted-foreground">Upload and organize competition photos with automatic thumbnail generation and cloud storage.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container py-20 text-center space-y-8">
        <div className="art-deco-frame max-w-2xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-serif font-bold mb-4">Ready to Transform Your Tournaments?</h2>
          <p className="text-muted-foreground mb-8">Join university sports organizers who trust Sportify Campus for seamless event management.</p>
          <a href={getLoginUrl()} className="btn-primary inline-block">
            Start Your First Event
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-background/50 mt-20">
        <div className="container py-12 text-center text-sm text-muted-foreground">
          <p>© 2026 Sportify Campus. Crafted for excellence.</p>
        </div>
      </footer>
    </div>
  );
}
