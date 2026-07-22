import Image from "next/image";
import React from "react";

export default function HeroLogos() {
  return (
    <div className="wrapper">
      <div className="max-w-[1016px] relative z-30 mx-auto pt-10 pb-16">
        <p className="text-center select-none text-white/50 text-lg font-medium">
          Trusted by worlds largest companies including...
        </p>
        <div className="flex flex-wrap justify-center items-center gap-2 md:gap-7 mt-5">
          <Image
            src="/images/brands/br-1.svg"
            className="h-10 w-15 opacity-50 transition hover:opacity-100"
            alt=""
            width={15}
            height={10}
          />
          <Image
            src="/images/brands/br-2.svg"
            className="h-12 w-30 opacity-50 transition hover:opacity-100"
            width={30}
            height={12}
            alt=""
          />
          <Image
            src="/images/brands/br-3.svg"
            className="h-12 w-40 opacity-50 transition hover:opacity-100"
            width={40}
            height={12}
            alt=""
          />
          <Image
            src="/images/brands/br-4.svg"
            className="h-25 w-30 opacity-50 transition hover:opacity-100"
            alt=""
            width={30}
            height={25}
          />
          <Image
            src="/images/brands/br-5.svg"
            className="h-12 w-20 opacity-50 transition hover:opacity-100"
            width={20}
            height={12}
            alt=""
          />
          <Image
            src="/images/brands/br-6.svg"
            className="h-12 w-15 opacity-50 transition hover:opacity-100"
            width={15}
            height={12}
            alt=""
          />
          <Image
            src="/images/brands/br-7.svg"
            className="h-10 w-20 opacity-50 transition hover:opacity-100"
            width={20}
            height={10}
            alt=""
          />
        </div>
      </div>
    </div>
  );
}