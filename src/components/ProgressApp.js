"use client";
import React, { useState, useEffect, useCallback } from "react";
import {
  Clock,
  Calendar,
  Globe,
  Linkedin,
  Github,
  Link,
  Instagram,
} from "lucide-react";

// Define the time units and their durations in milliseconds.
const timeUnits = [
  { name: "Millisecond", duration: 1, color: "bg-blue-500" },
  { name: "Second", duration: 1000, color: "bg-green-500" },
  { name: "Minute", duration: 60000, color: "bg-yellow-500" },
  { name: "Hour", duration: 3600000, color: "bg-orange-500" },
  { name: "Day", duration: 86400000, color: "bg-red-500" },
  { name: "Week", duration: 604800000, color: "bg-purple-500" },
  { name: "Month", duration: 2629746000, color: "bg-pink-500" },
  { name: "Year", duration: 31556952000, color: "bg-indigo-500" },
  { name: "Decade", duration: 315569520000, color: "bg-cyan-500" },
  { name: "Century", duration: 3155695200000, color: "bg-emerald-500" },
  { name: "Millennium", duration: 31556952000000, color: "bg-amber-500" },
];

/**
 * Formats a duration in milliseconds into a human-readable string.
 * This is used to display the time remaining for each unit.
 * @param {number} ms - The duration in milliseconds.
 * @param {string} unitName - The name of the time unit (e.g., "Minute", "Day").
 * @returns {string} The formatted time string.
 */
const formatRemainingTime = (ms, unitName) => {
  const now = new Date();

  if (unitName === "Millisecond" || unitName === "Second") {
    // For milliseconds and seconds, the remaining time is just ms.
    const remainingMs =
      unitName === "Millisecond"
        ? 1000 - now.getMilliseconds()
        : 1000 - now.getMilliseconds();
    return `${remainingMs} milliseconds left`;
  }
  if (unitName === "Minute") {
    // Calculate remaining seconds directly.
    const remainingSeconds = 59 - now.getSeconds();
    return `${remainingSeconds} seconds left`;
  }
  if (unitName === "Hour") {
    // Calculate remaining minutes and seconds.
    const remainingMinutes = 59 - now.getMinutes();
    const remainingSeconds = 59 - now.getSeconds();
    return `${remainingMinutes} minutes, ${remainingSeconds} seconds left`;
  }
  if (unitName === "Day") {
    // Calculate remaining hours and minutes.
    const remainingHours = 23 - now.getHours();
    const remainingMinutes = 59 - now.getMinutes();
    return `${remainingHours} hours, ${remainingMinutes} minutes left`;
  }
  if (unitName === "Week") {
    // Calculate remaining days and hours.
    const currentDayOfWeek = now.getDay(); // 0 is Sunday, 1 is Monday
    const daysUntilNextSunday = (7 - currentDayOfWeek) % 7;
    const remainingHours = 23 - now.getHours();
    return `${daysUntilNextSunday} days, ${remainingHours} hours left`;
  }
  if (unitName === "Month") {
    // Calculate remaining days in the current month.
    const lastDayOfMonth = new Date(
      now.getFullYear(),
      now.getMonth() + 1,
      0
    ).getDate();
    const remainingDays = lastDayOfMonth - now.getDate();
    return `${remainingDays} days left`;
  }
  if (unitName === "Year") {
    // Calculate remaining days in the year.
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    const endOfYear = new Date(now.getFullYear() + 1, 0, 1);
    const totalDaysInYear =
      (endOfYear.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24);
    const daysPassed =
      (now.getTime() - startOfYear.getTime()) / (1000 * 60 * 60 * 24);
    const remainingDays = Math.ceil(totalDaysInYear - daysPassed);
    return `${remainingDays} days left`;
  }

  // Fallback for larger units (Decade, Century, Millennium)
  const remainingDays = Math.floor(ms / (1000 * 60 * 60 * 24));
  return `${remainingDays.toLocaleString()} days left`;
};

/**
 * A reusable component to display a progress bar for a given time unit.
 * @param {object} props - The component props.
 * @param {object} props.unit - The time unit object.
 * @param {number} props.realTimestamp - The current Unix timestamp in milliseconds.
 * @param {boolean} props.isActive - Whether the unit is currently active (hovered).
 */
const ProgressBar = ({ unit, realTimestamp, isActive }) => {
  // Calculate the progress based on the current timestamp modulo the unit's duration.
  const progress = ((realTimestamp % unit.duration) / unit.duration) * 100;

  // Calculate the time remaining until the next full cycle.
  const remainingTimeMs = unit.duration - (realTimestamp % unit.duration);

  return (
    <div
      className={`bg-card border border-border rounded-lg p-6 transition-all duration-300 hover:bg-accent/50 ${
        isActive ? "ring-2 ring-primary/20 shadow-lg" : ""
      }`}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full ${unit.color}`} />
          <h3 className="text-lg font-semibold text-foreground">
            Next {unit.name}
          </h3>
        </div>
        <div className="text-sm text-muted-foreground font-mono">
          {formatRemainingTime(remainingTimeMs, unit.name)}
        </div>
      </div>

      <div className="relative h-3 bg-secondary rounded-full overflow-hidden mb-3">
        <div
          className={`absolute top-0 left-0 h-full ${unit.color} transition-all duration-150 ease-out rounded-full`}
          style={{ width: `${progress}%` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-pulse" />
      </div>

      <div className="flex justify-between text-xs text-muted-foreground font-mono">
        <span>{progress.toFixed(2)}% complete</span>
        <span>
          {(
            ((unit.duration - (realTimestamp % unit.duration)) /
              unit.duration) *
            100
          ).toFixed(2)}
          % remaining
        </span>
      </div>
    </div>
  );
};

/**
 * A reusable component to display a single statistical value.
 * @param {object} props - The component props.
 * @param {React.ElementType} props.icon - The icon component to display.
 * @param {string} props.title - The title of the stat.
 * @param {string} props.value - The main value to display.
 * @param {string} props.subtitle - The subtitle for the value.
 */
const StatCard = ({ icon: Icon, title, value, subtitle }) => (
  <div className="bg-card border border-border rounded-lg p-6 hover:bg-accent/50 transition-all duration-300">
    <div className="flex items-center gap-3 mb-2">
      <Icon className="w-5 h-5 text-primary" />
      <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
        {title}
      </h3>
    </div>
    <div className="text-2xl font-bold text-foreground mb-1">{value}</div>
    <div className="text-sm text-muted-foreground">{subtitle}</div>
  </div>
);

/**
 * The main application component for the progress tracker.
 */
export default function ProgressApp() {
  const [realTime, setRealTime] = useState(new Date());
  const [selectedUnit, setSelectedUnit] = useState(null);

  // This state is used to prevent the hydration mismatch.
  // We'll only render the dynamic time display after the component has mounted on the client.
  const [isClient, setIsClient] = useState(false);

  // Memoized function to update the real time.
  const updateTime = useCallback(() => {
    setRealTime(new Date());
  }, []);

  useEffect(() => {
    // Set isClient to true once the component has mounted on the client.
    setIsClient(true);
    const interval = setInterval(updateTime, 16); // ~60fps for smooth animation
    return () => clearInterval(interval);
  }, [updateTime]);

  // Calculates the number of days passed in the current year.
  const getDaysInYear = () => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 1);
    const diff = now - start;
    return Math.floor(diff / (1000 * 60 * 60 * 24));
  };

  return (
    <>
      <style jsx global>{`
        /* Target the scrollbar itself */
        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }

        /* Target the scrollbar track (the area behind the thumb) */
        ::-webkit-scrollbar-track {
          background: #111827; /* Darker track color */
          border-radius: 10px;
        }

        /* Target the scrollbar thumb (the draggable handle) */
        ::-webkit-scrollbar-thumb {
          background: white; /* Black/dark gray thumb color */
          border-radius: 10px;
          border: 2px solid #111827;
        }

        /* Add a hover state for the thumb to make it interactive */
        ::-webkit-scrollbar-thumb:hover {
          background: #374151; /* Lighter black/dark gray on hover */
        }
      `}</style>
      <div className="min-h-screen bg-background relative overflow-hidden">
        {/* Background Watermark */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
          <div className="text-[20rem] font-extrabold text-white/5 dark:text-gray-800/5 select-none transition-transform duration-1000 animate-pulse">
            ∞
          </div>
        </div>

        {/* Header */}
        <header className="border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-50">
          <div className="container mx-auto px-4 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-primary-foreground" />
              </div>
              <h1 className="text-xl font-semibold text-foreground">
                Temporal Progress
              </h1>
            </div>
            {/* Nav Links */}
            <div className="flex items-center space-x-4">
              <a
                href="https://www.linkedin.com/in/azman08/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <Linkedin size={20} />
              </a>
              <a
                href="https://github.com/azman08"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <Github size={20} />
              </a>
              {/* Portfolio Link - Using a generic Link icon */}
              <a
                href="https://portfolio1-sigma-green.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <Link size={20} />
              </a>
              {/* Instagram Link */}
              <a
                href="https://www.instagram.com/codewithazman/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <Instagram size={20} />
              </a>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="container mx-auto px-4 py-8 relative z-10">
          {/* Stats Section */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {isClient ? (
              <StatCard
                icon={Clock}
                title="Current Time"
                value={realTime.toLocaleTimeString()}
                subtitle="Your local time"
              />
            ) : (
              <StatCard
                icon={Clock}
                title="Current Time"
                value="--:--:--"
                subtitle="Loading..."
              />
            )}

            <StatCard
              icon={Calendar}
              title="Today"
              value={realTime.toLocaleDateString("en-US", {
                weekday: "long",
                month: "short",
                day: "numeric",
              })}
              subtitle={realTime.getFullYear().toString()}
            />
            <StatCard
              icon={Globe}
              title="This Year"
              value={getDaysInYear()}
              subtitle="Days completed"
            />
          </div>

          {/* Progress Bars Section */}
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-foreground mb-2">
                Time Progress Visualization
              </h2>
              <p className="text-muted-foreground font-medium text-sm max-w-3xl mx-auto">
                Watch as time unfolds across different scales.
                <br /> Each bar represents the progress of time through various
                units, from milliseconds to millennia.
              </p>
            </div>
            {isClient ? (
              <div className="grid gap-4">
                {timeUnits.map((unit) => (
                  <div
                    key={unit.name}
                    onMouseEnter={() => setSelectedUnit(unit.name)}
                    onMouseLeave={() => setSelectedUnit(null)}
                    className="animate-fade-in"
                  >
                    <ProgressBar
                      unit={unit}
                      realTimestamp={realTime.getTime()}
                      isActive={selectedUnit === unit.name}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex justify-center items-center h-40">
                <p className="text-lg text-muted-foreground">
                  Loading progress bars...
                </p>
              </div>
            )}
          </div>

          {/* Info Section */}
          <div className="mt-16 text-center">
            <div className="bg-card border border-border rounded-lg p-8 max-w-4xl mx-auto">
              <h3 className="text-2xl font-semibold text-foreground mb-4">
                Understanding Time
              </h3>
              <p className="text-muted-foreground leading-relaxed mb-6">
                This visualization shows how time progresses through different
                scales simultaneously. While a second ticks by, milliseconds
                complete thousands of cycles. While a day passes, hours complete
                24 cycles. Each unit of time contains countless smaller units,
                creating an infinite progression of nested cycles that help us
                understand the nature of temporal flow.
              </p>

              <p className="italic text-lg text-primary mb-6">
                `Time waits for no one, so make every moment count`
              </p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div className="p-4">
                  <div className="text-2xl font-bold text-foreground">11</div>
                  <div className="text-sm text-muted-foreground">
                    Time Units
                  </div>
                </div>
                <div className="p-4">
                  <div className="text-2xl font-bold text-foreground">∞</div>
                  <div className="text-sm text-muted-foreground">
                    Possibilities
                  </div>
                </div>
                <div className="p-4">
                  <div className="text-2xl font-bold text-foreground">1</div>
                  <div className="text-sm text-muted-foreground">
                    Present Moment
                  </div>
                </div>
                <div className="p-4">
                  <div className="text-2xl font-bold text-foreground">60</div>
                  <div className="text-sm text-muted-foreground">
                    FPS Updates
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t border-border mt-16 py-8">
          <div className="container mx-auto px-4 text-center">
            <h2 className="text-muted-foreground font-semibold">
              • Built by{" "}
              <a
                href="https://www.linkedin.com/in/azman08/"
                className="text-primary hover:underline"
              >
                Azman Ali
              </a>
            </h2>
          </div>
        </footer>

        {/* Personal Watermark */}
        <div className="absolute bottom-4 left-4 z-20 text-xs text-muted-foreground opacity-50">
          <div className="font-semibold mb-1">Azman</div>
          <div className="flex items-center gap-2">
            <a
              href="https://www.linkedin.com/in/azman08/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-primary transition-colors"
            >
              <Linkedin size={16} />
            </a>
            <a
              href="https://github.com/azman08"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-primary transition-colors"
            >
              <Github size={16} />
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
