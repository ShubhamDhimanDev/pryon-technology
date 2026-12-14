import Image from "next/image";
import ae from "flag-icons/flags/1x1/ae.svg";
import au from "flag-icons/flags/1x1/au.svg";
import de from "flag-icons/flags/1x1/de.svg";
import gb from "flag-icons/flags/1x1/gb.svg";
import india from "flag-icons/flags/1x1/in.svg";
import us from "flag-icons/flags/1x1/us.svg";

/* Image files rather than flag emoji, which Windows shows as two letters. */
const FLAGS = { ae, au, de, gb, in: india, us };

export default function Flag({ code, size = 20 }: { code: keyof typeof FLAGS; size?: number }) {
  return (
    <Image
      src={FLAGS[code]}
      alt=""
      width={size}
      height={size}
      unoptimized
      className="shrink-0 rounded-full ring-1 ring-black/10"
      style={{ width: size, height: size }}
    />
  );
}
