import "./labs.css";
import "./demos.css";
import "./studio.css";
import "./prototype.css";

export default function LabsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div data-labs-root>{children}</div>;
}
