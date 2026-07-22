import Image from 'next/image';
import Link from 'next/link';
import HeroLogos from '../hero-logos';
import { Subheading } from './subheading';
import { IntroVideo } from './intro-video';

export default function HeroSection() {
  return (
    <section className="pt-10 sm:pt-16 -mt-10 relative overflow-hidden dark:bg-[#171F2E]">
      <div className="max-w-[120rem] mx-auto relative">
        <div className="wrapper px-4 sm:px-6 lg:px-8">
          <div className="max-w-[800px] mx-auto">
            <div className="text-center pb-10 sm:pb-16">
              <Subheading text="Your Single Support Change's The Million's of Peaple's Life..." />

              <h1 className="text-gray-700 select-none mx-auto font-bold mb-4 text-2xl sm:text-4xl md:text-[50px] dark:text-white/90 select-none leading-tight sm:leading-snug md:leading-[64px] max-w-[700px]">
                Supply The Most Important Necessities..
              </h1>
              <p className="max-w-[537px] select-none text-center mx-auto dark:text-gray-400 text-gray-500 text-sm sm:text-base px-4 select-none sm:px-0">
                When you choose to give where the need is most urgent, you are putting God&apos;s love into motion for families facing their darkest hours. Your generosity empowers Operation Blessing to provide life-changing intervention.
              </p>

              <div className="mt-7 sm:mt-9 flex sm:flex-row flex-col gap-3 relative z-30 items-center justify-center">
                <Link
                  href="/pricing"
                  className="bg-primary-500 transition h-11 sm:h-12 inline-flex items-center justify-center hover:bg-primary-600 px-5 sm:px-6 py-2.5 sm:py-3 rounded-full text-white select-none text-sm font-medium w-full sm:w-auto max-w-[280px]"
                >
                  Donate Now
                </Link>

                <IntroVideo />
              </div>
            </div>
          </div>

          <div className="max-w-[1000px] mx-auto relative px-0 sm:px-2">
            <div className="p-2 sm:p-3 md:p-[18px] relative z-30 rounded-[20px] sm:rounded-[32px] border border-white/30 dark:border-white/10 bg-white/20">
              <Image
                src="/images/hero/hero-img.jpg"
                alt=""
                className="w-full rounded-xl sm:rounded-2xl block dark:hidden"
                width={966}
                height={552}
                priority
              />
              <Image
                src="/images/hero/hero-img-dark.jpg"
                alt=""
                className="w-full rounded-xl sm:rounded-2xl hidden dark:block"
                width={966}
                height={552}
                priority
              />
            </div>
            <div className="absolute hidden lg:block z-10 -top-20 -translate-y-20 left-1/2 -translate-x-1/2">
              <svg width="1300" height="1001" viewBox="0 0 1300 1001" fill="none" xmlns="http://www.w3.org/2000/svg">
                <g opacity="0.7" filter="url(#filter0_f_9279_7148)">
                  <circle cx="800" cy="500.03" r="300" fill="#4E6EFF" />
                </g>
                <g opacity="0.3" filter="url(#filter1_f_9279_7148)">
                  <circle cx="500" cy="500.03" r="300" fill="#FF58D5" />
                </g>
                <defs>
                  <filter id="filter0_f_9279_7148" x="300" y="0.029541" width="1000" height="1000" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                    <feFlood floodOpacity="0" result="BackgroundImageFix" />
                    <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
                    <feGaussianBlur stdDeviation="100" result="effect1_foregroundBlur_9279_7148" />
                  </filter>
                  <filter id="filter1_f_9279_7148" x="0" y="0.029541" width="1000" height="1000" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
                    <feFlood floodOpacity="0" result="BackgroundImageFix" />
                    <feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape" />
                    <feGaussianBlur stdDeviation="100" result="effect1_foregroundBlur_9279_7148" />
                  </filter>
                </defs>
              </svg>
            </div>
          </div>
        </div>

        <div className="max-[1100px]:hidden">
          <div className="absolute select-none top-14 left-16 floating-1 bg-purple-800/80 text-white py-3 px-4 rounded-full dark:bg-purple-600 font-extrabold text-lg shadow-lg">🏠︎ Home Allowance</div>
         
          <div className="absolute select-none left-[145px] top-[298px] floating-2 max-[1240px]:left-[80px]  dark:bg-blue-500 bg-blue-400 text-white py-3 px-9 rounded-full dark:bg-blue-600 font-extrabold text-lg shadow-lg">⛨ Health Care</div>
          
          <div className="absolute select-none right-16 top-[108px] floating-3 dark:bg-rose-500 bg-rose-400 text-white py-3 px-6 rounded-full dark:bg-blue-600 font-extrabold text-lg shadow-lg" >📑 Provide Study</div>
          
          <div className="absolute select-none top-[316px] right-[200px] floating-4 max-[1240px]:right-[80px] max-[1350px]:right-[150px] max-[1500px]:right-[200px] dark:bg-teal-500 bg-teal-400 text-white py-3 px-7 rounded-full dark:bg-blue-600 font-extrabold text-lg shadow-lg" >𓌉◯𓇋 Provide Food</div>
        </div>
      </div>
      <div className="hero-glow-bg pointer-events-none w-full h-167.5 absolute z-10 bottom-0"></div>
      <HeroLogos />
    </section>
  );
}
