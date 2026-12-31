import React, { forwardRef, useEffect, useState } from "react";
import type { Icon as PhosphorIcon, IconProps } from "@phosphor-icons/react";
import { usedIcons } from "@/lib/client/phosphor/used";
import { letterLoaders } from "@/lib/client/phosphor/loaders";

type Props = {
  icon: string;
} & IconProps;

// Local patch: upstream bundled all 1512 Phosphor icons (6.4 MB) into every
// page. Only a small set is bundled (phosphor/used.ts); any other icon is loaded
// on demand together with the icons that share its first letter.
// null = there is no such icon.
const loaded: Record<string, PhosphorIcon | null> = { ...usedIcons };

const Icon = forwardRef<SVGSVGElement, Props>(({ icon, ...rest }, ref) => {
  const [, rerender] = useState(0);
  const IconComponent = loaded[icon];

  useEffect(() => {
    if (loaded[icon] !== undefined) return;

    let mounted = true;
    const load = letterLoaders[icon[0]];

    (load ? load() : Promise.resolve({}))
      .then((icons) => {
        Object.assign(loaded, icons);
        if (loaded[icon] === undefined) loaded[icon] = null;
        if (mounted) rerender((n) => n + 1);
      })
      .catch((error) => console.error(`Could not load icon ${icon}`, error));

    return () => {
      mounted = false;
    };
  }, [icon]);

  if (IconComponent) return <IconComponent ref={ref} {...rest} />;
  if (IconComponent === null) return null;

  // Keep the space so that the layout does not jump
  return (
    <svg
      width={rest.size ?? "1em"}
      height={rest.size ?? "1em"}
      className={rest.className}
      aria-hidden
    />
  );
});

Icon.displayName = "Icon";

export default Icon;
