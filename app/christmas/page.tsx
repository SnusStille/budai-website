import ChristmasCalendar from "@/components/christmas/ChristmasCalendar";

// This is a server component that just renders the client component.
// Metadata is defined in layout.tsx.
export default function ChristmasPage() {
  return <ChristmasCalendar lang="en" />;
}
