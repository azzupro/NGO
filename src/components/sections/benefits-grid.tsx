import Image from "next/image";
import Link from "next/link";
import React from "react";

export default function BenefitsGrid() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-[#0f172a] dark:via-[#171f2e] dark:to-[#1e293b] py-16">
      <div className="wrapper">
        <div className="max-w-2xl mx-auto mb-12 text-center">
          <h2 className="max-w-lg mx-auto mb-3 select-none font-bold text-center text-black dark:text-white/90 text-2xl md:text-title-lg">
            Send Your Love Monthly..
          </h2>
          <p className="max-w-2xl select-none mx-auto text-base dark:text-white font-normal leading-6 text-black/70">
            Together, we can bring help and hope to the hurting every single month. Will you join us in providing critical aid like food, water, medical care, disaster relief and children‘s programs to those in desperate need?
          </p>
        </div>
        <div className="max-w-[1008px] mx-auto">
          <div className="grid lg:grid-cols-12 gap-8">

            <div className="lg:col-span-6">
  <div className="relative overflow-hidden rounded-3xl min-h-[450px] group shadow-2xl hover:-translate-y-2 h-full transition-all duration-500">

    <Image
      src="/images/benefits/bn-1.png"
      alt="Real Stories"
      fill
      priority
      className="object-cover object-center group-hover:scale-110 transition-transform duration-700"
    />


    <div className="absolute inset-0 bg-gradient-to-t from-slate-900/95 via-slate-900/55 to-slate-900/20"></div>

    <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-blue-500/30 blur-3xl"></div>
    <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full bg-cyan-400/20 blur-3xl"></div>

    <div className="relative z-10 flex flex-col justify-end h-full p-8 md:p-10">

      <h3 className="text-3xl select-none md:text-4xl font-bold text-white leading-tight mb-5">
        Real Stories. Real Impact.
        <br />
        Delivered to You.
      </h3>

      <p className="max-w-lg select-none text-white/90 text-base leading-8 mb-8">
        Be the first to know about life-changing programs, emergency relief
        efforts, inspiring success stories, and opportunities to make a
        difference. Join our community and receive important updates directly
        in your inbox.
      </p>

      <Link
        href="/member-dashboard"
        className="inline-flex w-fit items-center gap-2 rounded-full
        bg-blue-600 px-8 py-3 font-semibold text-white
        hover:bg-blue-700 hover:shadow-xl hover:shadow-blue-500/40
        transition-all duration-300"
      >
        Count Me In
        <span>→</span>
      </Link>

    </div>
  </div>
</div>

           <div className="lg:col-span-6">
  <div
    className="relative overflow-hidden rounded-3xl min-h-[520px] group
    shadow-2xl hover:shadow-blue-500/30 transition-all duration-500
    hover:-translate-y-2"
  >
  
    <Image
      src="/images/benefits/bn-2.png"
      alt="Operation Care Mission"
      fill
      className="object-cover group-hover:scale-110 transition-transform duration-700"
    />

    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/60 to-black/20"></div>

    <div className="relative z-10 flex flex-col justify-end h-full p-8 md:p-10">
   

      <h3 className="text-3xl select-none md:text-4xl font-bold text-white mb-5">
        Operation Care Mission
      </h3>

      <p className="text-white/90 select-none leading-8 max-w-lg text-base">
        Operation Care Mission is a global nonprofit platform dedicated to
        bringing hope and humanitarian support to communities in need. Through
        compassionate relief efforts, we provide food, clean drinking water,
        medical assistance, child development, education, and emergency
        disaster response to improve lives around the world.
      </p>

    </div>
  </div>
</div>
            <div className="lg:col-span-12">
              <Link href="/pricing">
              <div className="lg:px-12 p-8 bg-[#2D0B70] lg:pb-0 lg:p-12 relative rounded-[20px] h-full lg:flex lg:flex-row justify-between bg-cover flex-col gap-5">
                <div className="max-w-sm relative z-10">
                  <h3 className="select-none font-bold text-white text-2xl md:text-3xl mb-4">
                    Care Today, Empower Tomorrow
                  </h3>
                  <p className="text-base select-none text-white/70">
                    Bringing hope, support, and opportunities to those in need. Every helping hand creates a stronger, brighter future for all.
                  </p>
                  <p className="text-base select-none text-white/70 mb-8">
                    Small Acts of Care, Big Impact on Lives. ✨🤝
                  </p>
                  <button
                    className="inline-flex w-fit items-center gap-1 rounded-full
                    bg-blue-600 px-4 py-3 text-white"
                  >
                    Donate for ASN
                  </button>
                </div>
                <div>
                  <Image
                    src="/images/benefits/bn-3.svg"
                    className="hidden lg:block relative z-10"
                    alt=""
                    width={359}
                    height={318}
                  />
                </div>
          
                <Image
                  src="/images/benefits/blur-shape.png"
                  alt=""
                  className="h-full w-full -z-0 absolute top-0 right-0"
                  width={399}
                  height={399}
                />
              </div>
               </Link>
            </div>
             
          </div>
        </div>
      </div>
    </section>
  );
}
