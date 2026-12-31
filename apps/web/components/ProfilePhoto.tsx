import React from "react";

type Props = {
  src?: string;
  className?: string;
  priority?: boolean;
  name?: string | null;
  large?: boolean;
};

export default function ProfilePhoto({
  className,
  name,
  large,
}: Props) {
  // Local patch: avatars are off, only the initial is shown
  return (
    <div
      className={`avatar drop-shadow-md placeholder ${className || ""} ${
        large ? "w-28 h-28" : "w-8 h-8"
      }`}
    >
      <div className="bg-base-100 text-neutral rounded-full w-full h-full ring-2 ring-neutral-content select-none">
        {name ? (
          <span className="text-xl capitalize">{name.slice(0, 1)}</span>
        ) : (
          <i className={`bi-person ${large ? "text-5xl" : "text-xl"}`}></i>
        )}
      </div>
    </div>
  );
}
