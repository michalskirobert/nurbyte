type SectionObserverOptions = {
  selector: string;
  expected: number;
  onEnter: (section: HTMLElement) => void;
  once?: boolean;
  threshold?: number;
};

export const observeSections = ({
  selector,
  expected,
  onEnter,
  once = false,
  threshold = 0.1,
}: SectionObserverOptions) => {
  if (!("IntersectionObserver" in window)) return () => {};
  const seen = new Set<HTMLElement>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        onEnter(entry.target as HTMLElement);
        if (once) observer.unobserve(entry.target);
      }
    },
    { threshold },
  );
  const scan = () => {
    document.querySelectorAll<HTMLElement>(selector).forEach((section) => {
      if (seen.has(section)) return;
      seen.add(section);
      observer.observe(section);
    });
  };
  scan();
  const mutation = new MutationObserver(() => {
    scan();
    if (seen.size >= expected) mutation.disconnect();
  });
  if (seen.size < expected)
    mutation.observe(document.body, { childList: true, subtree: true });
  return () => {
    mutation.disconnect();
    observer.disconnect();
  };
};
