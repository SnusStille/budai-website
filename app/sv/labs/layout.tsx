import "../../labs/labs.css";
import "../../labs/demos.css";
import "../../labs/studio.css";
import "../../labs/prototype.css";

export default function SvLabsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div data-labs-root>{children}</div>;
}
