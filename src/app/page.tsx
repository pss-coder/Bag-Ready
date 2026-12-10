import { BagSticker } from "@/features/bag-walls/components/bag-sticker";
import { FeltBackground } from "@/features/bag-walls/components/felt-background";
import { StartWallForm } from "@/features/bag-walls/components/start-wall-form";
import { occasionMeta } from "@/features/bag-walls/occasions";
import { bagOccasions } from "@/features/bag-walls/types";

const steps = [
  { emoji: "📸", title: "Snap your bag", body: "It's cut out on your phone and becomes a sticker. Only the sticker is saved." },
  { emoji: "📝", title: "Say what's inside", body: "Keys, laptop, snacks — tick them off as you pack." },
  { emoji: "🧵", title: "Share the board", body: "Friends and family stick their bags on too, and move them around live." },
];

export default function Home() {
  return (
    <FeltBackground>
      <main className="mx-auto flex max-w-lg flex-col px-5 pt-[max(2.5rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <p className="text-footnote font-semibold tracking-wide text-muted-foreground uppercase">BagReady</p>
        <h1 className="mt-1 text-large-title font-bold tracking-tight">Every bag, ready to go.</h1>
        <p className="mt-2 text-body text-muted-foreground">
          Your work bag, your day-out bag, your travel bag and the family bag — stuck on one shared wool board.
        </p>

        <div className="my-8 grid grid-cols-4 gap-2" aria-hidden>
          {bagOccasions.map((occasion, i) => (
            <div key={occasion} className={i % 2 ? "translate-y-3" : ""}>
              <div className={i % 2 ? "rotate-3" : "-rotate-3"}>
                <BagSticker photoUrl={null} emoji={occasionMeta[occasion].emoji} />
              </div>
              <p className="mt-1 text-center text-caption font-medium text-muted-foreground">{occasionMeta[occasion].label}</p>
            </div>
          ))}
        </div>

        <ol className="mb-7 overflow-hidden rounded-[12px] bg-card">
          {steps.map((step) => (
            <li key={step.title} className="flex items-start gap-3 border-b-[0.5px] border-border px-4 py-3 last:border-b-0">
              <span className="text-2xl" aria-hidden>{step.emoji}</span>
              <span>
                <span className="block text-body font-semibold">{step.title}</span>
                <span className="block text-subhead text-muted-foreground">{step.body}</span>
              </span>
            </li>
          ))}
        </ol>

        <StartWallForm />
      </main>
    </FeltBackground>
  );
}
