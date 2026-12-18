import { useTheme } from "next-themes";
import { useEffect, useId, useRef, useState } from "react";

export function Mermaid({ chart }: { chart: string }) {
  const id = `mermaid-${useId().replace(/[^\w-]/g, "")}`;
  const { resolvedTheme } = useTheme();
  const figure = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [svg, setSvg] = useState<string>();
  const [naturalWidth, setNaturalWidth] = useState(0);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    const element = figure.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "400px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || !resolvedTheme) return;
    let disposed = false;

    async function render() {
      const { default: mermaid } = await import("mermaid");
      if (disposed) return;
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: "strict",
        suppressErrorRendering: true,
        theme: resolvedTheme === "dark" ? "dark" : "default",
      });
      const result = await mermaid.render(id, chart);
      if (!disposed) setSvg(result.svg);
    }

    void render().catch(() => {
      if (!disposed) setSvg(undefined);
    });
    return () => {
      disposed = true;
    };
  }, [visible, chart, id, resolvedTheme]);

  useEffect(() => {
    const diagram = figure.current?.querySelector("svg");
    const viewport = diagram?.parentElement;
    if (!diagram || !viewport) return;
    const width = diagram.viewBox.baseVal.width;
    const observer = new ResizeObserver(() => {
      setNaturalWidth(width > viewport.clientWidth ? width : 0);
    });
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [svg]);

  return (
    <figure
      ref={figure}
      className="mermaid-diagram not-prose my-6 overflow-x-auto rounded-xl border bg-fd-card p-4"
    >
      {svg ? (
        <>
          {naturalWidth > 0 && (
            <button
              type="button"
              className="ms-auto mb-3 block rounded-md border px-2 py-1 text-xs hover:bg-fd-accent"
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? "适应宽度" : "查看原图"}
            </button>
          )}
          <div
            className="overflow-x-auto"
            style={
              {
                "--diagram-width":
                  expanded && naturalWidth ? `${naturalWidth}px` : undefined,
              } as React.CSSProperties
            }
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        </>
      ) : (
        <details>
          <summary className="cursor-pointer text-sm">
            查看 Mermaid 源码
          </summary>
          <pre className="mt-3 overflow-x-auto text-sm">
            <code>{chart}</code>
          </pre>
        </details>
      )}
    </figure>
  );
}
